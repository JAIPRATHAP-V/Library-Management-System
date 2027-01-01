package com.smartlibrary.service;

import com.smartlibrary.dto.book.AuthorDto;
import com.smartlibrary.dto.book.BookRequest;
import com.smartlibrary.dto.book.BookResponse;
import com.smartlibrary.entity.*;
import com.smartlibrary.enums.BookCondition;
import com.smartlibrary.enums.BookStatus;
import com.smartlibrary.enums.CopyStatus;
import com.smartlibrary.exception.ConflictException;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final CategoryRepository categoryRepository;
    private final AuthorRepository authorRepository;
    private final PublisherRepository publisherRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public Page<BookResponse> searchBooks(String query, Long categoryId, BookStatus status, Boolean onlyAvailable, Pageable pageable) {
        return bookRepository.searchBooks(query, categoryId, status, onlyAvailable, pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public BookResponse getBookById(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));
        return mapToResponse(book);
    }

    @Transactional(readOnly = true)
    public BookResponse getBookByIsbn(String isbn) {
        Book book = bookRepository.findByIsbn(isbn)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with isbn: " + isbn));
        return mapToResponse(book);
    }

    @Transactional
    public BookResponse createBook(BookRequest request) {
        if (bookRepository.existsByIsbn(request.getIsbn().trim())) {
            throw new ConflictException("Book with ISBN " + request.getIsbn() + " already exists");
        }

        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));
        }

        Publisher publisher = null;
        if (request.getPublisherId() != null) {
            publisher = publisherRepository.findById(request.getPublisherId())
                    .orElseThrow(() -> new ResourceNotFoundException("Publisher not found with id: " + request.getPublisherId()));
        }

        Set<Author> authors = new HashSet<>();
        if (request.getAuthorIds() != null && !request.getAuthorIds().isEmpty()) {
            authors.addAll(authorRepository.findAllById(request.getAuthorIds()));
        }

        Book book = Book.builder()
                .isbn(request.getIsbn().trim())
                .title(request.getTitle().trim())
                .publisher(publisher)
                .category(category)
                .authors(authors)
                .publicationYear(request.getPublicationYear())
                .language(request.getLanguage() != null ? request.getLanguage() : "English")
                .edition(request.getEdition())
                .description(request.getDescription())
                .coverImage(request.getCoverImage())
                .shelfLocation(request.getShelfLocation())
                .price(request.getPrice() != null ? request.getPrice() : BigDecimal.ZERO)
                .totalCopies(0)
                .availableCopies(0)
                .status(BookStatus.AVAILABLE)
                .build();

        Book saved = bookRepository.save(book);

        // Optionally generate initial copies
        int initialCopies = request.getInitialCopies() != null ? request.getInitialCopies() : 1;
        if (initialCopies > 0) {
            List<BookCopy> copies = new ArrayList<>();
            for (int i = 1; i <= initialCopies; i++) {
                String accessionNumber = "ACC-" + saved.getIsbn().replace("-", "") + "-" + String.format("%03d", i);
                BookCopy copy = BookCopy.builder()
                        .book(saved)
                        .accessionNumber(accessionNumber)
                        .shelfLocation(saved.getShelfLocation())
                        .purchaseDate(LocalDate.now())
                        .price(saved.getPrice())
                        .condition(BookCondition.NEW)
                        .status(CopyStatus.AVAILABLE)
                        .build();
                copies.add(copy);
            }
            bookCopyRepository.saveAll(copies);

            saved.setTotalCopies(initialCopies);
            saved.setAvailableCopies(initialCopies);
            saved.setStatus(BookStatus.AVAILABLE);
            saved = bookRepository.save(saved);
        }

        auditLogService.log("CREATE_BOOK", "Book", saved.getId().toString(), "Created book: " + saved.getTitle() + " with " + initialCopies + " copies");
        return mapToResponse(saved);
    }

    @Transactional
    public BookResponse updateBook(Long id, BookRequest request) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));

        if (!book.getIsbn().equalsIgnoreCase(request.getIsbn().trim()) && bookRepository.existsByIsbn(request.getIsbn().trim())) {
            throw new ConflictException("Book with ISBN " + request.getIsbn() + " already exists");
        }

        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));
        }

        Publisher publisher = null;
        if (request.getPublisherId() != null) {
            publisher = publisherRepository.findById(request.getPublisherId())
                    .orElseThrow(() -> new ResourceNotFoundException("Publisher not found with id: " + request.getPublisherId()));
        }

        if (request.getAuthorIds() != null) {
            Set<Author> authors = new HashSet<>(authorRepository.findAllById(request.getAuthorIds()));
            book.setAuthors(authors);
        }

        book.setIsbn(request.getIsbn().trim());
        book.setTitle(request.getTitle().trim());
        book.setCategory(category);
        book.setPublisher(publisher);
        book.setPublicationYear(request.getPublicationYear());
        book.setLanguage(request.getLanguage());
        book.setEdition(request.getEdition());
        book.setDescription(request.getDescription());
        book.setCoverImage(request.getCoverImage());
        book.setShelfLocation(request.getShelfLocation());
        if (request.getPrice() != null) {
            book.setPrice(request.getPrice());
        }

        Book updated = bookRepository.save(book);
        auditLogService.log("UPDATE_BOOK", "Book", updated.getId().toString(), "Updated book: " + updated.getTitle());
        return mapToResponse(updated);
    }

    @Transactional
    public void deleteBook(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));

        bookRepository.delete(book);
        auditLogService.log("DELETE_BOOK", "Book", id.toString(), "Deleted book: " + book.getTitle());
    }

    @Transactional
    public void updateBookCopyCounts(Long bookId) {
        Book book = bookRepository.findById(bookId).orElse(null);
        if (book == null) return;

        List<BookCopy> copies = bookCopyRepository.findByBookId(bookId);
        int total = copies.size();
        int available = (int) copies.stream().filter(c -> c.getStatus() == CopyStatus.AVAILABLE).count();

        book.setTotalCopies(total);
        book.setAvailableCopies(available);
        if (available == 0 && total > 0) {
            book.setStatus(BookStatus.OUT_OF_STOCK);
        } else if (total == 0) {
            book.setStatus(BookStatus.ARCHIVED);
        } else {
            book.setStatus(BookStatus.AVAILABLE);
        }
        bookRepository.save(book);
    }

    public BookResponse mapToResponse(Book b) {
        List<AuthorDto> authorDtos = b.getAuthors().stream()
                .map(a -> AuthorDto.builder()
                        .id(a.getId())
                        .name(a.getName())
                        .biography(a.getBiography())
                        .email(a.getEmail())
                        .nationality(a.getNationality())
                        .build())
                .collect(Collectors.toList());

        return BookResponse.builder()
                .id(b.getId())
                .isbn(b.getIsbn())
                .title(b.getTitle())
                .publisherId(b.getPublisher() != null ? b.getPublisher().getId() : null)
                .publisherName(b.getPublisher() != null ? b.getPublisher().getName() : null)
                .categoryId(b.getCategory() != null ? b.getCategory().getId() : null)
                .categoryName(b.getCategory() != null ? b.getCategory().getName() : null)
                .categoryCode(b.getCategory() != null ? b.getCategory().getCode() : null)
                .authors(authorDtos)
                .publicationYear(b.getPublicationYear())
                .language(b.getLanguage())
                .edition(b.getEdition())
                .description(b.getDescription())
                .coverImage(b.getCoverImage())
                .shelfLocation(b.getShelfLocation())
                .price(b.getPrice())
                .totalCopies(b.getTotalCopies())
                .availableCopies(b.getAvailableCopies())
                .status(b.getStatus())
                .createdAt(b.getCreatedAt())
                .updatedAt(b.getUpdatedAt())
                .build();
    }
}
