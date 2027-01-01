package com.smartlibrary.service;

import com.smartlibrary.dto.circulation.IssueResponse;
import com.smartlibrary.dto.circulation.RenewalResponse;
import com.smartlibrary.dto.circulation.ReturnResponse;
import com.smartlibrary.dto.dashboard.AdminDashboardStats;
import com.smartlibrary.dto.dashboard.ChartPoint;
import com.smartlibrary.dto.dashboard.LibrarianStats;
import com.smartlibrary.dto.dashboard.MemberDashboardStats;
import com.smartlibrary.dto.fine.FineResponse;
import com.smartlibrary.dto.fine.PaymentResponse;
import com.smartlibrary.dto.member.MemberResponse;
import com.smartlibrary.dto.reservation.ReservationResponse;
import com.smartlibrary.entity.Member;
import com.smartlibrary.enums.*;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final MemberRepository memberRepository;
    private final BookIssueRepository issueRepository;
    private final BookReturnRepository returnRepository;
    private final ReservationRepository reservationRepository;
    private final RenewalRepository renewalRepository;
    private final FineRepository fineRepository;
    private final FinePaymentRepository finePaymentRepository;
    private final CirculationService circulationService;
    private final MemberService memberService;
    private final FineService fineService;
    private final ReservationService reservationService;

    @Transactional(readOnly = true)
    public AdminDashboardStats getAdminDashboardStats() {
        long totalBooks = bookRepository.count();
        Long totalCopies = bookRepository.countTotalCopies();
        Long availableCopies = bookRepository.countTotalAvailableCopies();
        long issuedBooks = issueRepository.countByStatus(IssueStatus.ISSUED);
        long totalMembers = memberRepository.count();
        long activeMembers = memberRepository.countByStatus(MemberStatus.ACTIVE);
        long overdueBooks = issueRepository.countOverdueIssues(LocalDateTime.now());
        long pendingReservations = reservationRepository.countByStatus(ReservationStatus.PENDING);
        BigDecimal outstandingFines = fineRepository.sumTotalOutstandingFines();
        BigDecimal collectedFines = finePaymentRepository.sumTotalPayments();

        // Monthly trends
        List<Map<String, Object>> monthlyIssues = issueRepository.getMonthlyIssueTrends();
        List<Map<String, Object>> monthlyReturns = returnRepository.getMonthlyReturnTrends();
        Map<String, Long> returnsMap = new HashMap<>();
        for (Map<String, Object> r : monthlyReturns) {
            returnsMap.put(String.valueOf(r.get("month")), ((Number) r.get("returnCount")).longValue());
        }

        List<ChartPoint> monthlyIssuesAndReturns = new ArrayList<>();
        if (monthlyIssues.isEmpty()) {
            monthlyIssuesAndReturns.add(new ChartPoint("Current", issuedBooks, (Number) 0));
        } else {
            for (Map<String, Object> item : monthlyIssues) {
                String month = String.valueOf(item.get("month"));
                Number issueCnt = (Number) item.get("issueCount");
                Number returnCnt = returnsMap.getOrDefault(month, 0L);
                monthlyIssuesAndReturns.add(new ChartPoint(month, issueCnt, returnCnt));
            }
        }

        // Popular categories
        List<Map<String, Object>> catCounts = bookRepository.countBooksByCategory();
        List<ChartPoint> popularCategories = catCounts.stream()
                .map(m -> new ChartPoint(String.valueOf(m.get("categoryName")), (Number) m.get("bookCount"), null))
                .collect(Collectors.toList());

        // Most borrowed books
        List<Map<String, Object>> popularBooks = issueRepository.findMostBorrowedBooks(PageRequest.of(0, 5));
        List<ChartPoint> mostBorrowed = popularBooks.stream()
                .map(m -> new ChartPoint(String.valueOf(m.get("title")), (Number) m.get("borrowCount"), null))
                .collect(Collectors.toList());

        // Monthly payment trends
        List<Map<String, Object>> paymentTrends = finePaymentRepository.getMonthlyPaymentTrends();
        List<ChartPoint> fineCharts = paymentTrends.stream()
                .map(m -> new ChartPoint(String.valueOf(m.get("month")), (Number) m.get("totalAmount"), null))
                .collect(Collectors.toList());

        // Recent activities
        List<IssueResponse> recentIssues = issueRepository.findTop5ByOrderByIssueDateDesc().stream()
                .map(circulationService::mapToResponse)
                .collect(Collectors.toList());

        List<ReturnResponse> recentReturns = returnRepository.findTop5ByOrderByReturnDateDesc().stream()
                .map(r -> ReturnResponse.builder()
                        .id(r.getId())
                        .issueId(r.getIssue().getId())
                        .issueNumber(r.getIssue().getIssueNumber())
                        .bookTitle(r.getIssue().getBookCopy().getBook().getTitle())
                        .accessionNumber(r.getIssue().getBookCopy().getAccessionNumber())
                        .memberName(r.getIssue().getMember().getUser().getFullName())
                        .returnReceiptNumber(r.getReturnReceiptNumber())
                        .returnDate(r.getReturnDate())
                        .overdueDays(r.getOverdueDays())
                        .fineAmount(r.getFineAmount())
                        .conditionOnReturn(r.getConditionOnReturn())
                        .notes(r.getNotes())
                        .build())
                .collect(Collectors.toList());

        List<MemberResponse> recentMembers = memberRepository.findAll(PageRequest.of(0, 5)).getContent().stream()
                .map(memberService::mapToResponse)
                .collect(Collectors.toList());

        List<ReservationResponse> recentReservations = reservationRepository.findTop5ByOrderByReservationDateDesc().stream()
                .map(reservationService::mapToResponse)
                .collect(Collectors.toList());

        List<PaymentResponse> recentPayments = finePaymentRepository.findTop5ByOrderByPaymentDateDesc().stream()
                .map(p -> PaymentResponse.builder()
                        .id(p.getId())
                        .receiptNumber(p.getReceiptNumber())
                        .fineId(p.getFine().getId())
                        .fineNumber(p.getFine().getFineNumber())
                        .memberId(p.getMember().getId())
                        .memberName(p.getMember().getUser().getFullName())
                        .amountPaid(p.getAmountPaid())
                        .remainingFineBalance(p.getFine().getBalanceAmount())
                        .fineStatus(p.getFine().getStatus())
                        .paymentMethod(p.getPaymentMethod())
                        .transactionReference(p.getTransactionReference())
                        .receivedByName(p.getReceivedByUser().getFullName())
                        .paymentDate(p.getPaymentDate())
                        .notes(p.getNotes())
                        .build())
                .collect(Collectors.toList());

        return AdminDashboardStats.builder()
                .totalBooks(totalBooks)
                .totalBookCopies(totalCopies != null ? totalCopies : 0)
                .availableBookCopies(availableCopies != null ? availableCopies : 0)
                .issuedBooks(issuedBooks)
                .totalMembers(totalMembers)
                .activeMembers(activeMembers)
                .overdueBooks(overdueBooks)
                .pendingReservations(pendingReservations)
                .totalOutstandingFines(outstandingFines != null ? outstandingFines : BigDecimal.ZERO)
                .totalCollectedFines(collectedFines != null ? collectedFines : BigDecimal.ZERO)
                .monthlyIssuesAndReturns(monthlyIssuesAndReturns)
                .popularCategories(popularCategories)
                .mostBorrowedBooks(mostBorrowed)
                .monthlyFineCollections(fineCharts)
                .recentIssues(recentIssues)
                .recentReturns(recentReturns)
                .recentMembers(recentMembers)
                .recentReservations(recentReservations)
                .recentPayments(recentPayments)
                .build();
    }

    @Transactional(readOnly = true)
    public LibrarianStats getLibrarianStats() {
        long activeOverdue = issueRepository.countOverdueIssues(LocalDateTime.now());
        long pendingReservations = reservationRepository.countByStatus(ReservationStatus.PENDING);
        long pendingRenewals = renewalRepository.countByStatus(RenewalStatus.PENDING);
        BigDecimal pendingFines = fineRepository.sumTotalOutstandingFines();

        List<IssueResponse> urgentOverdue = issueRepository.findOverdueIssues(LocalDateTime.now()).stream()
                .limit(10)
                .map(circulationService::mapToResponse)
                .collect(Collectors.toList());

        List<ReservationResponse> reservations = reservationRepository.searchReservations(null, ReservationStatus.PENDING, PageRequest.of(0, 10))
                .getContent().stream()
                .map(reservationService::mapToResponse)
                .collect(Collectors.toList());

        List<RenewalResponse> renewals = renewalRepository.findByStatus(RenewalStatus.PENDING, PageRequest.of(0, 10))
                .getContent().stream()
                .map(circulationService::mapRenewalToResponse)
                .collect(Collectors.toList());

        return LibrarianStats.builder()
                .todayIssues(issueRepository.countByStatus(IssueStatus.ISSUED))
                .todayReturns(returnRepository.count())
                .activeOverdueCount(activeOverdue)
                .pendingReservationsCount(pendingReservations)
                .pendingRenewalsCount(pendingRenewals)
                .pendingFinesAmount(pendingFines != null ? pendingFines : BigDecimal.ZERO)
                .urgentOverdueIssues(urgentOverdue)
                .pendingReservations(reservations)
                .pendingRenewals(renewals)
                .build();
    }

    @Transactional(readOnly = true)
    public MemberDashboardStats getMemberDashboardStats(Long userId) {
        Member member = memberRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member record not found for user: " + userId));

        List<IssueResponse> currentIssues = issueRepository.findByMemberIdAndStatus(member.getId(), IssueStatus.ISSUED).stream()
                .map(circulationService::mapToResponse)
                .collect(Collectors.toList());

        List<ReservationResponse> reservations = reservationRepository.findByMemberId(member.getId()).stream()
                .filter(r -> r.getStatus() != ReservationStatus.COMPLETED && r.getStatus() != ReservationStatus.CANCELLED)
                .map(reservationService::mapToResponse)
                .collect(Collectors.toList());

        List<FineResponse> unpaidFines = fineRepository.findByMemberId(member.getId()).stream()
                .filter(f -> f.getStatus() == FineStatus.PENDING || f.getStatus() == FineStatus.PARTIALLY_PAID)
                .map(fineService::mapToResponse)
                .collect(Collectors.toList());

        BigDecimal outstandingBalance = fineRepository.sumOutstandingFinesByMemberId(member.getId());

        return MemberDashboardStats.builder()
                .memberId(member.getMemberId())
                .memberName(member.getUser().getFullName())
                .memberType(member.getMemberType().name())
                .maxBooksAllowed(member.getMaxBooksAllowed())
                .currentlyBorrowedCount(currentIssues.size())
                .activeReservationsCount(reservations.size())
                .outstandingFineBalance(outstandingBalance != null ? outstandingBalance : BigDecimal.ZERO)
                .currentBorrowedBooks(currentIssues)
                .activeReservations(reservations)
                .unpaidFines(unpaidFines)
                .build();
    }
}
