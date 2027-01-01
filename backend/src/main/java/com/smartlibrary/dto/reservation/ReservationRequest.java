package com.smartlibrary.dto.reservation;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReservationRequest {
    @NotNull(message = "Book ID is required")
    private Long bookId;

    private Long memberId; // If librarian reserving on behalf of member
    private String notes;
}
