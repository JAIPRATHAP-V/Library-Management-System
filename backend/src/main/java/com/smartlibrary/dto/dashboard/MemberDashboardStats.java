package com.smartlibrary.dto.dashboard;

import com.smartlibrary.dto.circulation.IssueResponse;
import com.smartlibrary.dto.fine.FineResponse;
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
public class MemberDashboardStats {
    private String memberId;
    private String memberName;
    private String memberType;
    private int maxBooksAllowed;
    private int currentlyBorrowedCount;
    private int activeReservationsCount;
    private BigDecimal outstandingFineBalance;

    private List<IssueResponse> currentBorrowedBooks;
    private List<ReservationResponse> activeReservations;
    private List<FineResponse> unpaidFines;
}
