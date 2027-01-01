package com.smartlibrary.controller;

import com.smartlibrary.dto.book.BookCopyRequest;
import com.smartlibrary.dto.book.BookCopyResponse;
import com.smartlibrary.dto.common.ApiResponse;
import com.smartlibrary.dto.common.PageResponse;
import com.smartlibrary.enums.CopyStatus;
import com.smartlibrary.service.BookCopyService;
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
@RequestMapping("/api/copies")
@RequiredArgsConstructor
@Tag(name = "Book Inventory", description = "Endpoints for physical copy tracking and inventory control")
public class BookCopyController {

    private final BookCopyService copyService;

    @GetMapping
    @Operation(summary = "Search physical copies across inventory")
    public ResponseEntity<ApiResponse<PageResponse<BookCopyResponse>>> searchCopies(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) CopyStatus status,
            @RequestParam(required = false) Long bookId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        Page<BookCopyResponse> copies = copyService.searchCopies(query, status, bookId, pageable);
        return ResponseEntity.ok(ApiResponse.ok("Copies retrieved", PageResponse.of(copies)));
    }

    @GetMapping("/book/{bookId}")
    @Operation(summary = "Get all physical copies for a specific book")
    public ResponseEntity<ApiResponse<List<BookCopyResponse>>> getCopiesByBook(@PathVariable Long bookId) {
        List<BookCopyResponse> copies = copyService.getCopiesByBookId(bookId);
        return ResponseEntity.ok(ApiResponse.ok("Copies for book", copies));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get physical copy details by copy ID")
    public ResponseEntity<ApiResponse<BookCopyResponse>> getCopyById(@PathVariable Long id) {
        BookCopyResponse copy = copyService.getCopyById(id);
        return ResponseEntity.ok(ApiResponse.ok("Copy details", copy));
    }

    @GetMapping("/accession/{accessionNumber}")
    @Operation(summary = "Get physical copy by Accession / Barcode number")
    public ResponseEntity<ApiResponse<BookCopyResponse>> getCopyByAccession(@PathVariable String accessionNumber) {
        BookCopyResponse copy = copyService.getCopyByAccessionNumber(accessionNumber);
        return ResponseEntity.ok(ApiResponse.ok("Copy details", copy));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Add a new physical book copy to inventory")
    public ResponseEntity<ApiResponse<BookCopyResponse>> createCopy(@Valid @RequestBody BookCopyRequest request) {
        BookCopyResponse copy = copyService.createCopy(request);
        return new ResponseEntity<>(ApiResponse.ok("Copy created successfully", copy), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Update physical copy details (condition, shelf, status)")
    public ResponseEntity<ApiResponse<BookCopyResponse>> updateCopy(
            @PathVariable Long id,
            @Valid @RequestBody BookCopyRequest request
    ) {
        BookCopyResponse copy = copyService.updateCopy(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Copy updated successfully", copy));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete physical copy from inventory (Admin only)")
    public ResponseEntity<ApiResponse<Void>> deleteCopy(@PathVariable Long id) {
        copyService.deleteCopy(id);
        return ResponseEntity.ok(ApiResponse.ok("Copy deleted successfully", null));
    }
}
