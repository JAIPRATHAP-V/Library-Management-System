package com.smartlibrary.service;

import com.smartlibrary.dto.book.BookCopyRequest;
import com.smartlibrary.dto.book.BookCopyResponse;
import com.smartlibrary.entity.Book;
import com.smartlibrary.entity.BookCopy;
import com.smartlibrary.enums.BookCondition;
import com.smartlibrary.enums.CopyStatus;
import com.smartlibrary.exception.BadRequestException;
import com.smartlibrary.exception.ConflictException;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.BookCopyRepository;
import com.smartlibrary.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookCopyService {

    private final BookCopyRepository bookCopyRepository;
    private final BookRepository bookRepository;
    private final BookService bookService;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<BookCopyResponse> getCopiesByBookId(Long bookId) {
        return bookCopyRepository.findByBookId(bookId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<BookCopyResponse> searchCopies(String query, CopyStatus status, Long bookId, Pageable pageable) {
        return bookCopyRepository.searchCopies(query, status, bookId, pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public BookCopyResponse getCopyById(Long id) {
        BookCopy copy = bookCopyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book copy not found with id: " + id));
        return mapToResponse(copy);
    }

    @Transactional(readOnly = true)
    public BookCopyResponse getCopyByAccessionNumber(String accessionNumber) {
        BookCopy copy = bookCopyRepository.findByAccessionNumber(accessionNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Book copy not found with accession number: " + accessionNumber));
        return mapToResponse(copy);
    }

    @Transactional
    public BookCopyResponse createCopy(BookCopyRequest request) {
        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + request.getBookId()));

        String accessionNumber = request.getAccessionNumber();
        if (accessionNumber == null || accessionNumber.isBlank()) {
            accessionNumber = "ACC-" + book.getIsbn().replace("-", "") + "-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();
        } else if (bookCopyRepository.existsByAccessionNumber(accessionNumber)) {
            throw new ConflictException("Copy with accession number '" + accessionNumber + "' already exists");
        }

        BookCopy copy = BookCopy.builder()
                .book(book)
                .accessionNumber(accessionNumber)
                .shelfLocation(request.getShelfLocation() != null ? request.getShelfLocation() : book.getShelfLocation())
                .purchaseDate(request.getPurchaseDate() != null ? request.getPurchaseDate() : LocalDate.now())
                .price(request.getPrice() != null ? request.getPrice() : book.getPrice())
                .condition(request.getCondition() != null ? request.getCondition() : BookCondition.GOOD)
                .status(request.getStatus() != null ? request.getStatus() : CopyStatus.AVAILABLE)
                .notes(request.getNotes())
                .build();

        BookCopy saved = bookCopyRepository.save(copy);
        bookService.updateBookCopyCounts(book.getId());

        auditLogService.log("CREATE_BOOK_COPY", "BookCopy", saved.getId().toString(), "Added copy " + saved.getAccessionNumber() + " for book: " + book.getTitle());
        return mapToResponse(saved);
    }

    @Transactional
    public BookCopyResponse updateCopy(Long id, BookCopyRequest request) {
        BookCopy copy = bookCopyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book copy not found with id: " + id));

        if (request.getAccessionNumber() != null && !copy.getAccessionNumber().equalsIgnoreCase(request.getAccessionNumber())) {
            if (bookCopyRepository.existsByAccessionNumber(request.getAccessionNumber())) {
                throw new ConflictException("Accession number already in use");
            }
            copy.setAccessionNumber(request.getAccessionNumber());
        }

        if (request.getShelfLocation() != null) copy.setShelfLocation(request.getShelfLocation());
        if (request.getPurchaseDate() != null) copy.setPurchaseDate(request.getPurchaseDate());
        if (request.getPrice() != null) copy.setPrice(request.getPrice());
        if (request.getCondition() != null) copy.setCondition(request.getCondition());
        if (request.getStatus() != null) copy.setStatus(request.getStatus());
        if (request.getNotes() != null) copy.setNotes(request.getNotes());

        BookCopy updated = bookCopyRepository.save(copy);
        bookService.updateBookCopyCounts(copy.getBook().getId());

        auditLogService.log("UPDATE_BOOK_COPY", "BookCopy", updated.getId().toString(), "Updated copy: " + updated.getAccessionNumber());
        return mapToResponse(updated);
    }

    @Transactional
    public void deleteCopy(Long id) {
        BookCopy copy = bookCopyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book copy not found with id: " + id));

        if (copy.getStatus() == CopyStatus.ISSUED) {
            throw new BadRequestException("Cannot delete copy that is currently issued to a member");
        }

        Long bookId = copy.getBook().getId();
        bookCopyRepository.delete(copy);
        bookService.updateBookCopyCounts(bookId);

        auditLogService.log("DELETE_BOOK_COPY", "BookCopy", id.toString(), "Deleted copy: " + copy.getAccessionNumber());
    }

    public BookCopyResponse mapToResponse(BookCopy c) {
        return BookCopyResponse.builder()
                .id(c.getId())
                .bookId(c.getBook().getId())
                .bookTitle(c.getBook().getTitle())
                .bookIsbn(c.getBook().getIsbn())
                .bookCover(c.getBook().getCoverImage())
                .accessionNumber(c.getAccessionNumber())
                .shelfLocation(c.getShelfLocation())
                .purchaseDate(c.getPurchaseDate())
                .price(c.getPrice())
                .condition(c.getCondition())
                .status(c.getStatus())
                .notes(c.getNotes())
                .createdAt(c.getCreatedAt())
                .updatedAt(c.getUpdatedAt())
                .build();
    }
}
