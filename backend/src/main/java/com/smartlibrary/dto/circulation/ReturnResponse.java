package com.smartlibrary.dto.circulation;

import com.smartlibrary.enums.BookCondition;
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
public class ReturnResponse {
    private Long id;
    private Long issueId;
    private String issueNumber;
    private String bookTitle;
    private String accessionNumber;
    private String memberName;
    private String returnReceiptNumber;
    private LocalDateTime returnDate;
    private Integer overdueDays;
    private BigDecimal fineAmount;
    private BookCondition conditionOnReturn;
    private String notes;
    private Long fineId;
    private String fineNumber;
}
