package com.smartlibrary.dto.reservation;

import com.smartlibrary.enums.ReservationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReservationResponse {
    private Long id;
    private String reservationNumber;
    private Long bookId;
    private String bookTitle;
    private String bookIsbn;
    private String bookCover;
    private Long memberId;
    private String memberCode;
    private String memberName;
    private LocalDateTime reservationDate;
    private LocalDateTime expiryDate;
    private Integer queuePosition;
    private ReservationStatus status;
    private String notes;
}
