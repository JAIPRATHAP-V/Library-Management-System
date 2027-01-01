package com.smartlibrary.dto.dashboard;

import com.smartlibrary.dto.circulation.IssueResponse;
import com.smartlibrary.dto.circulation.ReturnResponse;
import com.smartlibrary.dto.fine.PaymentResponse;
import com.smartlibrary.dto.member.MemberResponse;
import com.smartlibrary.dto.reservation.ReservationResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardStats {
    // Stats cards
    private long totalBooks;
    private long totalBookCopies;
    private long availableBookCopies;
    private long issuedBooks;
    private long totalMembers;
    private long activeMembers;
    private long overdueBooks;
    private long pendingReservations;
    private BigDecimal totalOutstandingFines;
    private BigDecimal totalCollectedFines;

    // Analytics charts
    private List<ChartPoint> monthlyIssuesAndReturns;
    private List<ChartPoint> popularCategories;
    private List<ChartPoint> mostBorrowedBooks;
    private List<ChartPoint> monthlyFineCollections;

    // Recent activities
    private List<IssueResponse> recentIssues;
    private List<ReturnResponse> recentReturns;
    private List<MemberResponse> recentMembers;
    private List<ReservationResponse> recentReservations;
    private List<PaymentResponse> recentPayments;
}
