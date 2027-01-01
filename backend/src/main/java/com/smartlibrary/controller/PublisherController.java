package com.smartlibrary.controller;

import com.smartlibrary.dto.book.PublisherDto;
import com.smartlibrary.dto.common.ApiResponse;
import com.smartlibrary.dto.common.PageResponse;
import com.smartlibrary.service.PublisherService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/publishers")
@RequiredArgsConstructor
@Tag(name = "Publishers", description = "Endpoints for managing book publishers")
public class PublisherController {

    private final PublisherService publisherService;

    @GetMapping
    @Operation(summary = "Get all publishers")
    public ResponseEntity<ApiResponse<List<PublisherDto>>> getAllPublishers() {
        List<PublisherDto> list = publisherService.getAllPublishers();
        return ResponseEntity.ok(ApiResponse.ok("Publishers fetched", list));
    }

    @GetMapping("/search")
    @Operation(summary = "Search publishers with pagination")
    public ResponseEntity<ApiResponse<PageResponse<PublisherDto>>> searchPublishers(
            @RequestParam(required = false) String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<PublisherDto> paged = publisherService.searchPublishers(name, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Publishers page", PageResponse.of(paged)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get publisher by ID")
    public ResponseEntity<ApiResponse<PublisherDto>> getPublisherById(@PathVariable Long id) {
        PublisherDto dto = publisherService.getPublisherById(id);
        return ResponseEntity.ok(ApiResponse.ok("Publisher details", dto));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Create publisher")
    public ResponseEntity<ApiResponse<PublisherDto>> createPublisher(@Valid @RequestBody PublisherDto dto) {
        PublisherDto created = publisherService.createPublisher(dto);
        return new ResponseEntity<>(ApiResponse.ok("Publisher created successfully", created), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Update publisher")
    public ResponseEntity<ApiResponse<PublisherDto>> updatePublisher(
            @PathVariable Long id,
            @Valid @RequestBody PublisherDto dto
    ) {
        PublisherDto updated = publisherService.updatePublisher(id, dto);
        return ResponseEntity.ok(ApiResponse.ok("Publisher updated successfully", updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete publisher (Admin only)")
    public ResponseEntity<ApiResponse<Void>> deletePublisher(@PathVariable Long id) {
        publisherService.deletePublisher(id);
        return ResponseEntity.ok(ApiResponse.ok("Publisher deleted successfully", null));
    }
}
