package com.smartlibrary.dto.book;

import com.smartlibrary.enums.BookCondition;
import com.smartlibrary.enums.CopyStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookCopyResponse {
    private Long id;
    private Long bookId;
    private String bookTitle;
    private String bookIsbn;
    private String bookCover;
    private String accessionNumber;
    private String shelfLocation;
    private LocalDate purchaseDate;
    private BigDecimal price;
    private BookCondition condition;
    private CopyStatus status;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
