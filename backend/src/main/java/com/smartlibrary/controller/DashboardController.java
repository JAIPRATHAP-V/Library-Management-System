package com.smartlibrary.controller;

import com.smartlibrary.dto.common.ApiResponse;
import com.smartlibrary.dto.dashboard.AdminDashboardStats;
import com.smartlibrary.dto.dashboard.LibrarianStats;
import com.smartlibrary.dto.dashboard.MemberDashboardStats;
import com.smartlibrary.security.SecurityUtils;
import com.smartlibrary.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboards", description = "Endpoints for dynamic role-specific dashboard metrics and charts")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get dynamic admin dashboard statistics, charts and recent activity")
    public ResponseEntity<ApiResponse<AdminDashboardStats>> getAdminDashboard() {
        AdminDashboardStats stats = dashboardService.getAdminDashboardStats();
        return ResponseEntity.ok(ApiResponse.ok("Admin stats", stats));
    }

    @GetMapping("/librarian")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Get librarian daily operations desk stats and queues")
    public ResponseEntity<ApiResponse<LibrarianStats>> getLibrarianDashboard() {
        LibrarianStats stats = dashboardService.getLibrarianStats();
        return ResponseEntity.ok(ApiResponse.ok("Librarian stats", stats));
    }

    @GetMapping("/member")
    @Operation(summary = "Get logged in student/member dashboard stats and loans")
    public ResponseEntity<ApiResponse<MemberDashboardStats>> getMemberDashboard() {
        Long currentUserId = SecurityUtils.getCurrentUserId();
        MemberDashboardStats stats = dashboardService.getMemberDashboardStats(currentUserId);
        return ResponseEntity.ok(ApiResponse.ok("Member stats", stats));
    }
}
