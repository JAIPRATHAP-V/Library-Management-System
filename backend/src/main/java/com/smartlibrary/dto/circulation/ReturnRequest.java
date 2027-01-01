package com.smartlibrary.dto.circulation;

import com.smartlibrary.enums.BookCondition;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReturnRequest {
    @NotNull(message = "Issue ID is required")
    private Long issueId;

    private BookCondition conditionOnReturn;
    private BigDecimal damageFineAmount; // Optional extra fine for damage
    private String notes;
}
