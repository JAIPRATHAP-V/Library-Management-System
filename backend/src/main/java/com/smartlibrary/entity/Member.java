package com.smartlibrary.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.smartlibrary.enums.MemberStatus;
import com.smartlibrary.enums.MemberType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "members")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    @JsonIgnoreProperties({"password", "resetToken", "resetTokenExpiry"})
    private User user;

    @Column(name = "member_id", nullable = false, unique = true, length = 50)
    private String memberId;

    @Column(length = 100)
    private String department;

    @Column(name = "course_designation", length = 100)
    private String courseDesignation;

    @Enumerated(EnumType.STRING)
    @Column(name = "member_type", length = 30)
    @Builder.Default
    private MemberType memberType = MemberType.STUDENT;

    @Column(name = "max_books_allowed")
    @Builder.Default
    private Integer maxBooksAllowed = 4;

    @Column(name = "registration_date", nullable = false)
    private LocalDate registrationDate;

    @Column(name = "expiry_date", nullable = false)
    private LocalDate expiryDate;

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    @Builder.Default
    private MemberStatus status = MemberStatus.ACTIVE;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.registrationDate == null) {
            this.registrationDate = LocalDate.now();
        }
        if (this.expiryDate == null) {
            this.expiryDate = LocalDate.now().plusYears(1);
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
