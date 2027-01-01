package com.smartlibrary.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.smartlibrary.enums.FineStatus;
import com.smartlibrary.enums.FineType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "fines")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Fine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "fine_number", nullable = false, unique = true, length = 50)
    private String fineNumber;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "member_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Member member;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "issue_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private BookIssue issue;

    @Enumerated(EnumType.STRING)
    @Column(name = "fine_type", length = 30)
    @Builder.Default
    private FineType fineType = FineType.OVERDUE;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Column(name = "paid_amount", precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal paidAmount = BigDecimal.ZERO;

    @Column(name = "balance_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal balanceAmount;

    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    @Builder.Default
    private FineStatus status = FineStatus.PENDING;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "waived_by_user_id")
    @JsonIgnoreProperties({"password", "resetToken", "resetTokenExpiry"})
    private User waivedByUser;

    @Column(name = "waived_reason", columnDefinition = "TEXT")
    private String waivedReason;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.paidAmount == null) {
            this.paidAmount = BigDecimal.ZERO;
        }
        if (this.balanceAmount == null) {
            this.balanceAmount = this.amount;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
