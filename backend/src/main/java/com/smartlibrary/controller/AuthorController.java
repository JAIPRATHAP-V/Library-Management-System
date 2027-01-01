package com.smartlibrary.controller;

import com.smartlibrary.dto.book.AuthorDto;
import com.smartlibrary.dto.common.ApiResponse;
import com.smartlibrary.dto.common.PageResponse;
import com.smartlibrary.service.AuthorService;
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
@RequestMapping("/api/authors")
@RequiredArgsConstructor
@Tag(name = "Authors", description = "Endpoints for managing book authors")
public class AuthorController {

    private final AuthorService authorService;

    @GetMapping
    @Operation(summary = "Get all authors")
    public ResponseEntity<ApiResponse<List<AuthorDto>>> getAllAuthors() {
        List<AuthorDto> list = authorService.getAllAuthors();
        return ResponseEntity.ok(ApiResponse.ok("Authors fetched", list));
    }

    @GetMapping("/search")
    @Operation(summary = "Search authors with pagination")
    public ResponseEntity<ApiResponse<PageResponse<AuthorDto>>> searchAuthors(
            @RequestParam(required = false) String name,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<AuthorDto> paged = authorService.searchAuthors(name, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Authors page", PageResponse.of(paged)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get author by ID")
    public ResponseEntity<ApiResponse<AuthorDto>> getAuthorById(@PathVariable Long id) {
        AuthorDto dto = authorService.getAuthorById(id);
        return ResponseEntity.ok(ApiResponse.ok("Author details", dto));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Create author")
    public ResponseEntity<ApiResponse<AuthorDto>> createAuthor(@Valid @RequestBody AuthorDto dto) {
        AuthorDto created = authorService.createAuthor(dto);
        return new ResponseEntity<>(ApiResponse.ok("Author created successfully", created), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Update author")
    public ResponseEntity<ApiResponse<AuthorDto>> updateAuthor(
            @PathVariable Long id,
            @Valid @RequestBody AuthorDto dto
    ) {
        AuthorDto updated = authorService.updateAuthor(id, dto);
        return ResponseEntity.ok(ApiResponse.ok("Author updated successfully", updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete author (Admin only)")
    public ResponseEntity<ApiResponse<Void>> deleteAuthor(@PathVariable Long id) {
        authorService.deleteAuthor(id);
        return ResponseEntity.ok(ApiResponse.ok("Author deleted successfully", null));
    }
}
