package com.smartlibrary.dto.circulation;

import com.smartlibrary.enums.IssueStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IssueResponse {
    private Long id;
    private String issueNumber;

    private Long bookCopyId;
    private String accessionNumber;
    private Long bookId;
    private String bookTitle;
    private String bookIsbn;
    private String bookCover;

    private Long memberId;
    private String memberCode;
    private String memberName;
    private String memberEmail;

    private Long issuedByUserId;
    private String issuedByUserName;

    private LocalDateTime issueDate;
    private LocalDateTime dueDate;
    private LocalDateTime returnDate;
    private IssueStatus status;
    private Integer renewalCount;
    private Integer overdueDays;
    private BigDecimal calculatedFine;
    private String notes;
    private LocalDateTime createdAt;
}
