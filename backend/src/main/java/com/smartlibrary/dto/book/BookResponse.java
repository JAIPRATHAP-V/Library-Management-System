package com.smartlibrary.dto.book;

import com.smartlibrary.enums.BookStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookResponse {
    private Long id;
    private String isbn;
    private String title;
    private Long publisherId;
    private String publisherName;
    private Long categoryId;
    private String categoryName;
    private String categoryCode;
    private List<AuthorDto> authors;
    private Integer publicationYear;
    private String language;
    private String edition;
    private String description;
    private String coverImage;
    private String shelfLocation;
    private BigDecimal price;
    private Integer totalCopies;
    private Integer availableCopies;
    private BookStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
