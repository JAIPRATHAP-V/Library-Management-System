package com.smartlibrary.repository;

import com.smartlibrary.entity.Reservation;
import com.smartlibrary.enums.ReservationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    Optional<Reservation> findByReservationNumber(String reservationNumber);

    List<Reservation> findByMemberId(Long memberId);
    Page<Reservation> findByMemberId(Long memberId, Pageable pageable);

    List<Reservation> findByBookIdAndStatusOrderByQueuePositionAsc(Long bookId, ReservationStatus status);
    List<Reservation> findByBookIdAndStatusInOrderByQueuePositionAsc(Long bookId, Collection<ReservationStatus> statuses);

    boolean existsByBookIdAndMemberIdAndStatusIn(Long bookId, Long memberId, Collection<ReservationStatus> statuses);

    long countByStatus(ReservationStatus status);

    @Query("SELECT r FROM Reservation r WHERE " +
           "(:query IS NULL OR :query = '' OR " +
           " LOWER(r.reservationNumber) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(r.book.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(r.book.isbn) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(r.member.memberId) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(r.member.user.fullName) LIKE LOWER(CONCAT('%', :query, '%'))) " +
           "AND (:status IS NULL OR r.status = :status)")
    Page<Reservation> searchReservations(
        @Param("query") String query,
        @Param("status") ReservationStatus status,
        Pageable pageable
    );

    List<Reservation> findTop5ByOrderByReservationDateDesc();
}
