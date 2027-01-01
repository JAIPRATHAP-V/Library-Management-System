package com.smartlibrary.repository;

import com.smartlibrary.entity.BookCopy;
import com.smartlibrary.enums.CopyStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookCopyRepository extends JpaRepository<BookCopy, Long> {
    Optional<BookCopy> findByAccessionNumber(String accessionNumber);
    Boolean existsByAccessionNumber(String accessionNumber);

    List<BookCopy> findByBookId(Long bookId);
    Page<BookCopy> findByBookId(Long bookId, Pageable pageable);

    Page<BookCopy> findByStatus(CopyStatus status, Pageable pageable);
    long countByStatus(CopyStatus status);

    @Query("SELECT c FROM BookCopy c WHERE c.book.id = :bookId AND c.status = 'AVAILABLE'")
    List<BookCopy> findAvailableCopiesByBookId(@Param("bookId") Long bookId);

    @Query("SELECT c FROM BookCopy c WHERE " +
           "(:query IS NULL OR :query = '' OR " +
           " LOWER(c.accessionNumber) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(c.book.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(c.shelfLocation) LIKE LOWER(CONCAT('%', :query, '%'))) " +
           "AND (:status IS NULL OR c.status = :status) " +
           "AND (:bookId IS NULL OR c.book.id = :bookId)")
    Page<BookCopy> searchCopies(
        @Param("query") String query,
        @Param("status") CopyStatus status,
        @Param("bookId") Long bookId,
        Pageable pageable
    );
}
