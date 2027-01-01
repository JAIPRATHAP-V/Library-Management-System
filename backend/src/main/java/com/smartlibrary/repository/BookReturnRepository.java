package com.smartlibrary.repository;

import com.smartlibrary.entity.BookReturn;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface BookReturnRepository extends JpaRepository<BookReturn, Long> {
    Optional<BookReturn> findByIssueId(Long issueId);
    Optional<BookReturn> findByReturnReceiptNumber(String returnReceiptNumber);
    List<BookReturn> findTop5ByOrderByReturnDateDesc();

    @Query("SELECT FUNCTION('DATE_FORMAT', r.returnDate, '%Y-%m') as month, COUNT(r.id) as returnCount " +
           "FROM BookReturn r GROUP BY FUNCTION('DATE_FORMAT', r.returnDate, '%Y-%m') " +
           "ORDER BY month DESC")
    List<Map<String, Object>> getMonthlyReturnTrends();
}
