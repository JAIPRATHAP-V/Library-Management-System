package com.smartlibrary.dto.member;

import com.smartlibrary.enums.MemberStatus;
import com.smartlibrary.enums.MemberType;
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
public class MemberResponse {
    private Long id;
    private Long userId;
    private String username;
    private String fullName;
    private String email;
    private String phone;
    private String avatarUrl;

    private String memberId;
    private String department;
    private String courseDesignation;
    private MemberType memberType;
    private Integer maxBooksAllowed;
    private LocalDate registrationDate;
    private LocalDate expiryDate;
    private MemberStatus status;

    private Long activeIssuesCount;
    private BigDecimal outstandingFines;
    private LocalDateTime createdAt;
}
