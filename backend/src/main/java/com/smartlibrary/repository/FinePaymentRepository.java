package com.smartlibrary.repository;

import com.smartlibrary.entity.FinePayment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface FinePaymentRepository extends JpaRepository<FinePayment, Long> {
    Optional<FinePayment> findByReceiptNumber(String receiptNumber);
    List<FinePayment> findByFineId(Long fineId);
    List<FinePayment> findByMemberId(Long memberId);
    Page<FinePayment> findByMemberId(Long memberId, Pageable pageable);

    @Query("SELECT COALESCE(SUM(fp.amountPaid), 0) FROM FinePayment fp")
    BigDecimal sumTotalPayments();

    List<FinePayment> findTop5ByOrderByPaymentDateDesc();

    @Query("SELECT FUNCTION('DATE_FORMAT', fp.paymentDate, '%Y-%m') as month, SUM(fp.amountPaid) as totalAmount " +
           "FROM FinePayment fp GROUP BY FUNCTION('DATE_FORMAT', fp.paymentDate, '%Y-%m') " +
           "ORDER BY month DESC")
    List<Map<String, Object>> getMonthlyPaymentTrends();
}
