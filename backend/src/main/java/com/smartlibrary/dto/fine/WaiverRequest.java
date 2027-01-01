package com.smartlibrary.dto.fine;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WaiverRequest {
    @NotBlank(message = "Waiver reason is required")
    private String reason;
}
