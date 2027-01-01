package com.smartlibrary.dto.book;

import com.smartlibrary.enums.BookCondition;
import com.smartlibrary.enums.CopyStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookCopyRequest {
    @NotNull(message = "Book ID is required")
    private Long bookId;

    private String accessionNumber;
    private String shelfLocation;
    private LocalDate purchaseDate;
    private BigDecimal price;
    private BookCondition condition;
    private CopyStatus status;
    private String notes;
}
