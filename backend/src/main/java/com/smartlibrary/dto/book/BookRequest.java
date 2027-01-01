package com.smartlibrary.dto.book;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookRequest {
    @NotBlank(message = "ISBN is required")
    private String isbn;

    @NotBlank(message = "Title is required")
    private String title;

    private Long publisherId;
    private Long categoryId;
    private Set<Long> authorIds;

    private Integer publicationYear;
    private String language;
    private String edition;
    private String description;
    private String coverImage;
    private String shelfLocation;
    private BigDecimal price;

    // Optional initial copies to create automatically
    private Integer initialCopies;
}
