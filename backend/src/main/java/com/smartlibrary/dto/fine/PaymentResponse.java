package com.smartlibrary.dto.fine;

import com.smartlibrary.enums.FineStatus;
import com.smartlibrary.enums.PaymentMethod;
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
public class PaymentResponse {
    private Long id;
    private String receiptNumber;
    private Long fineId;
    private String fineNumber;
    private Long memberId;
    private String memberName;
    private BigDecimal amountPaid;
    private BigDecimal remainingFineBalance;
    private FineStatus fineStatus;
    private PaymentMethod paymentMethod;
    private String transactionReference;
    private String receivedByName;
    private LocalDateTime paymentDate;
    private String notes;
}
