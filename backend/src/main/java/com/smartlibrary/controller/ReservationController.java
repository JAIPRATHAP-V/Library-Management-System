package com.smartlibrary.controller;

import com.smartlibrary.dto.common.ApiResponse;
import com.smartlibrary.dto.common.PageResponse;
import com.smartlibrary.dto.reservation.ReservationRequest;
import com.smartlibrary.dto.reservation.ReservationResponse;
import com.smartlibrary.entity.Member;
import com.smartlibrary.enums.ReservationStatus;
import com.smartlibrary.repository.MemberRepository;
import com.smartlibrary.security.SecurityUtils;
import com.smartlibrary.service.ReservationService;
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
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
@Tag(name = "Reservations", description = "Endpoints for reserving unavailable books and queue management")
public class ReservationController {

    private final ReservationService reservationService;
    private final MemberRepository memberRepository;

    @PostMapping
    @Operation(summary = "Reserve a book")
    public ResponseEntity<ApiResponse<ReservationResponse>> reserveBook(@Valid @RequestBody ReservationRequest request) {
        ReservationResponse response = reservationService.reserveBook(request);
        return new ResponseEntity<>(ApiResponse.ok("Book reserved successfully", response), HttpStatus.CREATED);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Search all reservations")
    public ResponseEntity<ApiResponse<PageResponse<ReservationResponse>>> searchReservations(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) ReservationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        Page<ReservationResponse> reservations = reservationService.searchReservations(query, status, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Reservations retrieved", PageResponse.of(reservations)));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current member's reservations")
    public ResponseEntity<ApiResponse<List<ReservationResponse>>> getMyReservations() {
        Long currentUserId = SecurityUtils.getCurrentUserId();
        Member member = memberRepository.findByUserId(currentUserId).orElse(null);
        if (member == null) {
            return ResponseEntity.ok(ApiResponse.ok("No reservations found", List.of()));
        }
        List<ReservationResponse> list = reservationService.getMemberReservations(member.getId());
        return ResponseEntity.ok(ApiResponse.ok("My reservations", list));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Update reservation status (APPROVE, READY_FOR_PICKUP, COMPLETED, CANCELLED)")
    public ResponseEntity<ApiResponse<ReservationResponse>> updateStatus(
            @PathVariable Long id,
            @RequestParam ReservationStatus status,
            @RequestParam(required = false) String notes
    ) {
        ReservationResponse response = reservationService.updateStatus(id, status, notes);
        return ResponseEntity.ok(ApiResponse.ok("Reservation status updated to: " + status, response));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Cancel a reservation")
    public ResponseEntity<ApiResponse<Void>> cancelReservation(@PathVariable Long id) {
        reservationService.cancelReservation(id);
        return ResponseEntity.ok(ApiResponse.ok("Reservation cancelled successfully", null));
    }
}
