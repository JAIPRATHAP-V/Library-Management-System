package com.smartlibrary.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.smartlibrary.enums.RenewalStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "renewals")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Renewal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "renewal_number", nullable = false, unique = true, length = 50)
    private String renewalNumber;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "issue_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private BookIssue issue;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "member_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Member member;

    @Column(name = "request_date", nullable = false)
    private LocalDateTime requestDate;

    @Column(name = "old_due_date", nullable = false)
    private LocalDateTime oldDueDate;

    @Column(name = "new_due_date")
    private LocalDateTime newDueDate;

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    @Builder.Default
    private RenewalStatus status = RenewalStatus.PENDING;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "processed_by_user_id")
    @JsonIgnoreProperties({"password", "resetToken", "resetTokenExpiry"})
    private User processedByUser;

    @Column(name = "processed_date")
    private LocalDateTime processedDate;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.requestDate == null) {
            this.requestDate = LocalDateTime.now();
        }
    }
}
