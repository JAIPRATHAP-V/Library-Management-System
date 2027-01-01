package com.smartlibrary.service;

import com.smartlibrary.dto.reservation.ReservationRequest;
import com.smartlibrary.dto.reservation.ReservationResponse;
import com.smartlibrary.entity.Book;
import com.smartlibrary.entity.Member;
import com.smartlibrary.entity.Reservation;
import com.smartlibrary.enums.NotificationType;
import com.smartlibrary.enums.ReservationStatus;
import com.smartlibrary.exception.ConflictException;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.BookRepository;
import com.smartlibrary.repository.MemberRepository;
import com.smartlibrary.repository.ReservationRepository;
import com.smartlibrary.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;
    private final SettingService settingService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    @Transactional
    public ReservationResponse reserveBook(ReservationRequest request) {
        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + request.getBookId()));

        Member member;
        if (request.getMemberId() != null) {
            member = memberRepository.findById(request.getMemberId())
                    .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getMemberId()));
        } else {
            Long currentUserId = SecurityUtils.getCurrentUserId();
            member = memberRepository.findByUserId(currentUserId)
                    .orElseThrow(() -> new ResourceNotFoundException("Member record not found for logged in user"));
        }

        // Check if member already has active reservation for this book
        boolean alreadyReserved = reservationRepository.existsByBookIdAndMemberIdAndStatusIn(
                book.getId(),
                member.getId(),
                Arrays.asList(ReservationStatus.PENDING, ReservationStatus.APPROVED, ReservationStatus.READY_FOR_PICKUP)
        );
        if (alreadyReserved) {
            throw new ConflictException("You already have an active reservation for this book");
        }

        List<Reservation> activeQueue = reservationRepository.findByBookIdAndStatusInOrderByQueuePositionAsc(
                book.getId(),
                Arrays.asList(ReservationStatus.PENDING, ReservationStatus.APPROVED, ReservationStatus.READY_FOR_PICKUP)
        );
        int queuePosition = activeQueue.size() + 1;

        int expiryDays = settingService.getIntSetting("RESERVATION_EXPIRY_DAYS", 3);
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiryDate = now.plusDays(expiryDays);

        String reservationNumber = "RES-" + now.format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();

        Reservation reservation = Reservation.builder()
                .reservationNumber(reservationNumber)
                .book(book)
                .member(member)
                .reservationDate(now)
                .expiryDate(expiryDate)
                .queuePosition(queuePosition)
                .status(ReservationStatus.PENDING)
                .notes(request.getNotes())
                .build();

        Reservation saved = reservationRepository.save(reservation);

        notificationService.sendNotification(
                member.getUser().getId(),
                "Book Reservation Placed",
                "Your reservation for '" + book.getTitle() + "' was placed (Queue Position: #" + queuePosition + ").",
                NotificationType.RESERVATION,
                "/member/reservations"
        );

        auditLogService.log("RESERVE_BOOK", "Reservation", saved.getId().toString(),
                "Member " + member.getMemberId() + " reserved book: " + book.getTitle());

        return mapToResponse(saved);
    }

    @Transactional
    public ReservationResponse updateStatus(Long id, ReservationStatus status, String notes) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + id));

        reservation.setStatus(status);
        if (notes != null) reservation.setNotes(notes);

        if (status == ReservationStatus.READY_FOR_PICKUP) {
            int holdDays = settingService.getIntSetting("RESERVATION_EXPIRY_DAYS", 3);
            reservation.setExpiryDate(LocalDateTime.now().plusDays(holdDays));
        }

        Reservation updated = reservationRepository.save(reservation);

        notificationService.sendNotification(
                reservation.getMember().getUser().getId(),
                "Reservation Status Updated",
                "Your reservation for '" + reservation.getBook().getTitle() + "' is now: " + status,
                NotificationType.RESERVATION,
                "/member/reservations"
        );

        auditLogService.log("UPDATE_RESERVATION", "Reservation", id.toString(), "Reservation status changed to: " + status);
        return mapToResponse(updated);
    }

    @Transactional
    public void cancelReservation(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with id: " + id));

        reservation.setStatus(ReservationStatus.CANCELLED);
        reservationRepository.save(reservation);
        auditLogService.log("CANCEL_RESERVATION", "Reservation", id.toString(), "Cancelled reservation: " + reservation.getReservationNumber());
    }

    @Transactional(readOnly = true)
    public Page<ReservationResponse> searchReservations(String query, ReservationStatus status, Pageable pageable) {
        return reservationRepository.searchReservations(query, status, pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getMemberReservations(Long memberId) {
        return reservationRepository.findByMemberId(memberId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ReservationResponse mapToResponse(Reservation r) {
        return ReservationResponse.builder()
                .id(r.getId())
                .reservationNumber(r.getReservationNumber())
                .bookId(r.getBook().getId())
                .bookTitle(r.getBook().getTitle())
                .bookIsbn(r.getBook().getIsbn())
                .bookCover(r.getBook().getCoverImage())
                .memberId(r.getMember().getId())
                .memberCode(r.getMember().getMemberId())
                .memberName(r.getMember().getUser().getFullName())
                .reservationDate(r.getReservationDate())
                .expiryDate(r.getExpiryDate())
                .queuePosition(r.getQueuePosition())
                .status(r.getStatus())
                .notes(r.getNotes())
                .build();
    }
}
