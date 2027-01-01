package com.smartlibrary.dto.member;

import com.smartlibrary.enums.MemberStatus;
import com.smartlibrary.enums.MemberType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberRequest {
    private Long userId; // If linking existing user

    // Or creating new user + member
    private String username;
    private String password;
    @NotBlank(message = "Full name is required")
    private String fullName;
    @NotBlank(message = "Email is required")
    @Email(message = "Valid email is required")
    private String email;
    private String phone;

    private String memberId; // Can be generated if blank
    private String department;
    private String courseDesignation;
    private MemberType memberType;
    private Integer maxBooksAllowed;
    private LocalDate registrationDate;
    private LocalDate expiryDate;
    private MemberStatus status;
}
