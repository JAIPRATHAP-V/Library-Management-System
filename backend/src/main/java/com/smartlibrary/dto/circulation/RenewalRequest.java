package com.smartlibrary.dto.circulation;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RenewalRequest {
    @NotNull(message = "Issue ID is required")
    private Long issueId;

    private String remarks;
}
