package com.smartlibrary.dto.circulation;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IssueRequest {
    @NotNull(message = "Member ID is required")
    private Long memberId;

    @NotNull(message = "Book copy ID is required")
    private Long bookCopyId;

    private LocalDateTime dueDate; // Optional: system calculates from settings if null
    private String notes;
}
