package com.smartlibrary.dto.member;

import com.smartlibrary.dto.circulation.IssueResponse;
import com.smartlibrary.dto.fine.FineResponse;
import com.smartlibrary.dto.reservation.ReservationResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberHistoryResponse {
    private MemberResponse member;
    private List<IssueResponse> currentIssues;
    private List<IssueResponse> pastIssues;
    private List<ReservationResponse> reservations;
    private List<FineResponse> fines;
}
