package com.smartlibrary.repository;

import com.smartlibrary.entity.BookIssue;
import com.smartlibrary.enums.IssueStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface BookIssueRepository extends JpaRepository<BookIssue, Long> {
    Optional<BookIssue> findByIssueNumber(String issueNumber);

    List<BookIssue> findByMemberId(Long memberId);
    Page<BookIssue> findByMemberId(Long memberId, Pageable pageable);

    List<BookIssue> findByMemberIdAndStatus(Long memberId, IssueStatus status);
    long countByMemberIdAndStatus(Long memberId, IssueStatus status);

    boolean existsByBookCopyIdAndStatus(Long bookCopyId, IssueStatus status);

    @Query("SELECT i FROM BookIssue i WHERE i.status = 'ISSUED' AND i.dueDate < :now")
    List<BookIssue> findOverdueIssues(@Param("now") LocalDateTime now);

    @Query("SELECT COUNT(i) FROM BookIssue i WHERE i.status = 'ISSUED' AND i.dueDate < :now")
    long countOverdueIssues(@Param("now") LocalDateTime now);

    long countByStatus(IssueStatus status);

    @Query("SELECT i FROM BookIssue i WHERE " +
           "(:query IS NULL OR :query = '' OR " +
           " LOWER(i.issueNumber) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(i.bookCopy.accessionNumber) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(i.bookCopy.book.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(i.member.memberId) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(i.member.user.fullName) LIKE LOWER(CONCAT('%', :query, '%'))) " +
           "AND (" +
           "  (:status IS NULL) OR " +
           "  (:status = com.smartlibrary.enums.IssueStatus.OVERDUE AND i.status = com.smartlibrary.enums.IssueStatus.ISSUED AND i.dueDate < CURRENT_TIMESTAMP) OR " +
           "  (:status != com.smartlibrary.enums.IssueStatus.OVERDUE AND i.status = :status)" +
           ")")
    Page<BookIssue> searchIssues(
        @Param("query") String query,
        @Param("status") IssueStatus status,
        Pageable pageable
    );

    List<BookIssue> findTop5ByOrderByIssueDateDesc();

    @Query("SELECT i.bookCopy.book.title as title, COUNT(i.id) as borrowCount " +
           "FROM BookIssue i GROUP BY i.bookCopy.book.id, i.bookCopy.book.title " +
           "ORDER BY borrowCount DESC")
    List<Map<String, Object>> findMostBorrowedBooks(Pageable pageable);

    @Query("SELECT FUNCTION('DATE_FORMAT', i.issueDate, '%Y-%m') as month, COUNT(i.id) as issueCount " +
           "FROM BookIssue i GROUP BY FUNCTION('DATE_FORMAT', i.issueDate, '%Y-%m') " +
           "ORDER BY month DESC")
    List<Map<String, Object>> getMonthlyIssueTrends();
}
