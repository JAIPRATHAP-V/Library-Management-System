package com.smartlibrary.dto.book;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PublisherDto {
    private Long id;

    @NotBlank(message = "Publisher name is required")
    private String name;

    private String address;
    private String contactEmail;
    private String phone;
    private String website;
}
