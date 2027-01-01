package com.smartlibrary.dto.dashboard;

import com.smartlibrary.dto.circulation.IssueResponse;
import com.smartlibrary.dto.circulation.RenewalResponse;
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
public class LibrarianStats {
    private long todayIssues;
    private long todayReturns;
    private long activeOverdueCount;
    private long pendingReservationsCount;
    private long pendingRenewalsCount;
    private BigDecimal pendingFinesAmount;

    private List<IssueResponse> urgentOverdueIssues;
    private List<ReservationResponse> pendingReservations;
    private List<RenewalResponse> pendingRenewals;
}
