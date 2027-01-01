package com.smartlibrary.controller;

import com.smartlibrary.dto.common.ApiResponse;
import com.smartlibrary.dto.common.PageResponse;
import com.smartlibrary.dto.fine.FineResponse;
import com.smartlibrary.dto.fine.PaymentRequest;
import com.smartlibrary.dto.fine.PaymentResponse;
import com.smartlibrary.dto.fine.WaiverRequest;
import com.smartlibrary.entity.Member;
import com.smartlibrary.enums.FineStatus;
import com.smartlibrary.repository.MemberRepository;
import com.smartlibrary.security.SecurityUtils;
import com.smartlibrary.service.FineService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/fines")
@RequiredArgsConstructor
@Tag(name = "Fines & Payments", description = "Endpoints for fine tracking, payments, and waivers")
public class FineController {

    private final FineService fineService;
    private final MemberRepository memberRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Search library fines")
    public ResponseEntity<ApiResponse<PageResponse<FineResponse>>> searchFines(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) FineStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        Page<FineResponse> fines = fineService.searchFines(query, status, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Fines retrieved", PageResponse.of(fines)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get fine by ID")
    public ResponseEntity<ApiResponse<FineResponse>> getFineById(@PathVariable Long id) {
        FineResponse response = fineService.getFineById(id);
        return ResponseEntity.ok(ApiResponse.ok("Fine details", response));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current member's fines")
    public ResponseEntity<ApiResponse<List<FineResponse>>> getMyFines() {
        Long currentUserId = SecurityUtils.getCurrentUserId();
        Member member = memberRepository.findByUserId(currentUserId).orElse(null);
        if (member == null) {
            return ResponseEntity.ok(ApiResponse.ok("No fines found", List.of()));
        }
        List<FineResponse> list = fineService.getMemberFines(member.getId());
        return ResponseEntity.ok(ApiResponse.ok("My fines", list));
    }

    @PostMapping("/payments")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN', 'MEMBER')")
    @Operation(summary = "Record fine payment (Cash at Desk, UPI, Card, Online)")
    public ResponseEntity<ApiResponse<PaymentResponse>> recordPayment(@Valid @RequestBody PaymentRequest request) {
        PaymentResponse response = fineService.recordPayment(request);
        return new ResponseEntity<>(ApiResponse.ok("Payment recorded successfully", response), HttpStatus.CREATED);
    }

    @PostMapping("/{id}/request-payment")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Send formal fine payment request notice to student member")
    public ResponseEntity<ApiResponse<Void>> sendPaymentRequest(@PathVariable Long id) {
        fineService.sendPaymentRequest(id);
        return ResponseEntity.ok(ApiResponse.ok("Payment request notice sent to student successfully", null));
    }

    @PostMapping("/{id}/waive")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Waive fine with reason")
    public ResponseEntity<ApiResponse<FineResponse>> waiveFine(
            @PathVariable Long id,
            @Valid @RequestBody WaiverRequest request
    ) {
        FineResponse response = fineService.waiveFine(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Fine waived successfully", response));
    }

    @GetMapping("/{id}/payments")
    @Operation(summary = "Get payment receipt history for a fine")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getFinePayments(@PathVariable Long id) {
        List<PaymentResponse> list = fineService.getFinePayments(id);
        return ResponseEntity.ok(ApiResponse.ok("Payment history", list));
    }
}
