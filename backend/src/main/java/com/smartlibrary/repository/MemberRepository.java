package com.smartlibrary.repository;

import com.smartlibrary.entity.Member;
import com.smartlibrary.enums.MemberStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {
    Optional<Member> findByMemberId(String memberId);
    Optional<Member> findByUserId(Long userId);
    Boolean existsByMemberId(String memberId);
    long countByStatus(MemberStatus status);

    @Query("SELECT m FROM Member m WHERE " +
           "(:query IS NULL OR :query = '' OR " +
           " LOWER(m.memberId) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(m.user.fullName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(m.user.email) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(m.department) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(m.courseDesignation) LIKE LOWER(CONCAT('%', :query, '%'))) " +
           "AND (:status IS NULL OR m.status = :status)")
    Page<Member> searchMembers(
        @Param("query") String query,
        @Param("status") MemberStatus status,
        Pageable pageable
    );
}
