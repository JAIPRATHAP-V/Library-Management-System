package com.smartlibrary.dto.fine;

import com.smartlibrary.enums.FineStatus;
import com.smartlibrary.enums.FineType;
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
public class FineResponse {
    private Long id;
    private String fineNumber;
    private Long memberId;
    private String memberCode;
    private String memberName;
    private Long issueId;
    private String issueNumber;
    private String bookTitle;
    private FineType fineType;
    private BigDecimal amount;
    private BigDecimal paidAmount;
    private BigDecimal balanceAmount;
    private FineStatus status;
    private String waivedByName;
    private String waivedReason;
    private String notes;
    private LocalDateTime createdAt;
}
