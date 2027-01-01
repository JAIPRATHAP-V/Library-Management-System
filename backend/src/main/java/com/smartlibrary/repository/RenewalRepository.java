package com.smartlibrary.repository;

import com.smartlibrary.entity.Renewal;
import com.smartlibrary.enums.RenewalStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RenewalRepository extends JpaRepository<Renewal, Long> {
    Optional<Renewal> findByRenewalNumber(String renewalNumber);
    List<Renewal> findByMemberId(Long memberId);
    Page<Renewal> findByMemberId(Long memberId, Pageable pageable);
    List<Renewal> findByIssueId(Long issueId);
    Page<Renewal> findByStatus(RenewalStatus status, Pageable pageable);
    long countByStatus(RenewalStatus status);
}
