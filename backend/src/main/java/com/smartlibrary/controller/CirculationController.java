package com.smartlibrary.controller;

import com.smartlibrary.dto.circulation.*;
import com.smartlibrary.dto.common.ApiResponse;
import com.smartlibrary.dto.common.PageResponse;
import com.smartlibrary.enums.IssueStatus;
import com.smartlibrary.enums.RenewalStatus;
import com.smartlibrary.service.CirculationService;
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
@RequestMapping("/api/circulation")
@RequiredArgsConstructor
@Tag(name = "Circulation", description = "Endpoints for book issuing, returns, and renewals")
public class CirculationController {

    private final CirculationService circulationService;

    @PostMapping("/issue")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Issue a book copy to a member")
    public ResponseEntity<ApiResponse<IssueResponse>> issueBook(@Valid @RequestBody IssueRequest request) {
        IssueResponse response = circulationService.issueBook(request);
        return new ResponseEntity<>(ApiResponse.ok("Book issued successfully", response), HttpStatus.CREATED);
    }

    @PostMapping("/return")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Return a borrowed book with condition check and fine calculation")
    public ResponseEntity<ApiResponse<ReturnResponse>> returnBook(@Valid @RequestBody ReturnRequest request) {
        ReturnResponse response = circulationService.returnBook(request);
        return ResponseEntity.ok(ApiResponse.ok("Book returned successfully", response));
    }

    @PostMapping("/renew")
    @Operation(summary = "Request a book loan renewal")
    public ResponseEntity<ApiResponse<RenewalResponse>> requestRenewal(@Valid @RequestBody RenewalRequest request) {
        RenewalResponse response = circulationService.requestRenewal(request);
        return ResponseEntity.ok(ApiResponse.ok("Renewal requested successfully", response));
    }

    @PutMapping("/renewals/{id}/process")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Approve or reject a loan renewal request")
    public ResponseEntity<ApiResponse<RenewalResponse>> processRenewal(
            @PathVariable Long id,
            @RequestParam boolean approve,
            @RequestParam(required = false) String remarks
    ) {
        RenewalResponse response = circulationService.processRenewal(id, approve, remarks);
        return ResponseEntity.ok(ApiResponse.ok("Renewal processed successfully", response));
    }

    @GetMapping("/issues")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Search circulation issues")
    public ResponseEntity<ApiResponse<PageResponse<IssueResponse>>> searchIssues(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) IssueStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        Page<IssueResponse> issues = circulationService.searchIssues(query, status, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Issues retrieved", PageResponse.of(issues)));
    }

    @GetMapping("/issues/{id}")
    @Operation(summary = "Get issue details by ID")
    public ResponseEntity<ApiResponse<IssueResponse>> getIssueById(@PathVariable Long id) {
        IssueResponse response = circulationService.getIssueById(id);
        return ResponseEntity.ok(ApiResponse.ok("Issue details", response));
    }

    @GetMapping("/renewals")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Get list of renewals")
    public ResponseEntity<ApiResponse<PageResponse<RenewalResponse>>> getRenewals(
            @RequestParam(required = false) RenewalStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        Page<RenewalResponse> renewals = circulationService.getRenewals(status, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Renewals retrieved", PageResponse.of(renewals)));
    }
}
