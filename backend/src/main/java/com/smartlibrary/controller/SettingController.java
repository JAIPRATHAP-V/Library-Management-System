package com.smartlibrary.controller;

import com.smartlibrary.dto.common.ApiResponse;
import com.smartlibrary.entity.LibrarySetting;
import com.smartlibrary.service.SettingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
@Tag(name = "Library Settings", description = "Endpoints for configuring loan periods, fines, limits")
public class SettingController {

    private final SettingService settingService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all library settings (Admin only)")
    public ResponseEntity<ApiResponse<List<LibrarySetting>>> getAllSettings() {
        List<LibrarySetting> settings = settingService.getAllSettings();
        return ResponseEntity.ok(ApiResponse.ok("Settings list", settings));
    }

    @PutMapping("/{key}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update setting value (Admin only)")
    public ResponseEntity<ApiResponse<LibrarySetting>> updateSetting(
            @PathVariable String key,
            @RequestParam String value
    ) {
        LibrarySetting updated = settingService.updateSetting(key, value);
        return ResponseEntity.ok(ApiResponse.ok("Setting updated successfully", updated));
    }
}
