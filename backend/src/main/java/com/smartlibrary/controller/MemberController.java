package com.smartlibrary.controller;

import com.smartlibrary.dto.common.ApiResponse;
import com.smartlibrary.dto.common.PageResponse;
import com.smartlibrary.dto.member.MemberHistoryResponse;
import com.smartlibrary.dto.member.MemberRequest;
import com.smartlibrary.dto.member.MemberResponse;
import com.smartlibrary.enums.MemberStatus;
import com.smartlibrary.security.SecurityUtils;
import com.smartlibrary.service.MemberService;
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

@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
@Tag(name = "Members", description = "Endpoints for library member management and member history")
public class MemberController {

    private final MemberService memberService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Search library members with filtering and pagination")
    public ResponseEntity<ApiResponse<PageResponse<MemberResponse>>> getMembers(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) MemberStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        Page<MemberResponse> members = memberService.searchMembers(query, status, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Members retrieved", PageResponse.of(members)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Get member details by member ID")
    public ResponseEntity<ApiResponse<MemberResponse>> getMemberById(@PathVariable Long id) {
        MemberResponse response = memberService.getMemberById(id);
        return ResponseEntity.ok(ApiResponse.ok("Member details", response));
    }

    @GetMapping("/{id}/history")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Get full borrowing and reservation history for a member")
    public ResponseEntity<ApiResponse<MemberHistoryResponse>> getMemberHistory(@PathVariable Long id) {
        MemberHistoryResponse history = memberService.getMemberHistory(id);
        return ResponseEntity.ok(ApiResponse.ok("Member history", history));
    }

    @GetMapping("/me/history")
    @Operation(summary = "Get logged in member's own history")
    public ResponseEntity<ApiResponse<MemberHistoryResponse>> getMyHistory() {
        Long currentUserId = SecurityUtils.getCurrentUserId();
        MemberResponse currentMember = memberService.getMemberByUserId(currentUserId);
        MemberHistoryResponse history = memberService.getMemberHistory(currentMember.getId());
        return ResponseEntity.ok(ApiResponse.ok("My history", history));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Register a new library member")
    public ResponseEntity<ApiResponse<MemberResponse>> createMember(@Valid @RequestBody MemberRequest request) {
        MemberResponse response = memberService.createMember(request);
        return new ResponseEntity<>(ApiResponse.ok("Member registered successfully", response), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Update member details")
    public ResponseEntity<ApiResponse<MemberResponse>> updateMember(
            @PathVariable Long id,
            @Valid @RequestBody MemberRequest request
    ) {
        MemberResponse response = memberService.updateMember(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Member updated successfully", response));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Change member account status (ACTIVE, INACTIVE, SUSPENDED, EXPIRED)")
    public ResponseEntity<ApiResponse<MemberResponse>> changeStatus(
            @PathVariable Long id,
            @RequestParam MemberStatus status
    ) {
        MemberResponse response = memberService.changeStatus(id, status);
        return ResponseEntity.ok(ApiResponse.ok("Status changed to: " + status, response));
    }
}
