package com.smartlibrary.dto.circulation;

import com.smartlibrary.enums.RenewalStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RenewalResponse {
    private Long id;
    private String renewalNumber;
    private Long issueId;
    private String issueNumber;
    private String bookTitle;
    private String accessionNumber;
    private Long memberId;
    private String memberName;
    private LocalDateTime requestDate;
    private LocalDateTime oldDueDate;
    private LocalDateTime newDueDate;
    private RenewalStatus status;
    private String processedByName;
    private LocalDateTime processedDate;
    private String remarks;
}
