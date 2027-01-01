package com.smartlibrary.repository;

import com.smartlibrary.entity.Fine;
import com.smartlibrary.enums.FineStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface FineRepository extends JpaRepository<Fine, Long> {
    Optional<Fine> findByFineNumber(String fineNumber);
    Optional<Fine> findByIssueId(Long issueId);

    List<Fine> findByMemberId(Long memberId);
    Page<Fine> findByMemberId(Long memberId, Pageable pageable);

    Page<Fine> findByStatus(FineStatus status, Pageable pageable);

    @Query("SELECT COALESCE(SUM(f.balanceAmount), 0) FROM Fine f WHERE f.status IN ('PENDING', 'PARTIALLY_PAID')")
    BigDecimal sumTotalOutstandingFines();

    @Query("SELECT COALESCE(SUM(f.balanceAmount), 0) FROM Fine f WHERE f.member.id = :memberId AND f.status IN ('PENDING', 'PARTIALLY_PAID')")
    BigDecimal sumOutstandingFinesByMemberId(@Param("memberId") Long memberId);

    @Query("SELECT f FROM Fine f WHERE " +
           "(:query IS NULL OR :query = '' OR " +
           " LOWER(f.fineNumber) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(f.member.memberId) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(f.member.user.fullName) LIKE LOWER(CONCAT('%', :query, '%'))) " +
           "AND (:status IS NULL OR f.status = :status)")
    Page<Fine> searchFines(
        @Param("query") String query,
        @Param("status") FineStatus status,
        Pageable pageable
    );
}
