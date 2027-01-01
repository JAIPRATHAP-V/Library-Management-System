package com.smartlibrary.repository;

import com.smartlibrary.entity.Book;
import com.smartlibrary.enums.BookStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {
    Optional<Book> findByIsbn(String isbn);
    Boolean existsByIsbn(String isbn);

    @Query("SELECT b FROM Book b WHERE " +
           "(:query IS NULL OR :query = '' OR " +
           " LOWER(b.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(b.isbn) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(b.description) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " EXISTS (SELECT a FROM b.authors a WHERE LOWER(a.name) LIKE LOWER(CONCAT('%', :query, '%')))) " +
           "AND (:categoryId IS NULL OR b.category.id = :categoryId) " +
           "AND (:status IS NULL OR b.status = :status) " +
           "AND (:onlyAvailable IS NULL OR :onlyAvailable = false OR b.availableCopies > 0)")
    Page<Book> searchBooks(
        @Param("query") String query,
        @Param("categoryId") Long categoryId,
        @Param("status") BookStatus status,
        @Param("onlyAvailable") Boolean onlyAvailable,
        Pageable pageable
    );

    @Query("SELECT SUM(b.totalCopies) FROM Book b")
    Long countTotalCopies();

    @Query("SELECT SUM(b.availableCopies) FROM Book b")
    Long countTotalAvailableCopies();

    @Query("SELECT c.name as categoryName, COUNT(b.id) as bookCount FROM Book b JOIN b.category c GROUP BY c.name")
    List<Map<String, Object>> countBooksByCategory();
}
