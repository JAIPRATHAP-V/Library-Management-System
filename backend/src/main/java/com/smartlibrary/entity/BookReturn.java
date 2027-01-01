package com.smartlibrary.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.smartlibrary.enums.BookCondition;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "book_returns")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookReturn {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "issue_id", nullable = false, unique = true)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private BookIssue issue;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "returned_by_user_id", nullable = false)
    @JsonIgnoreProperties({"password", "resetToken", "resetTokenExpiry"})
    private User returnedByUser;

    @Column(name = "return_date", nullable = false)
    private LocalDateTime returnDate;

    @Column(name = "overdue_days")
    @Builder.Default
    private Integer overdueDays = 0;

    @Column(name = "fine_amount", precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal fineAmount = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "condition_on_return", length = 30)
    @Builder.Default
    private BookCondition conditionOnReturn = BookCondition.GOOD;

    @Column(name = "return_receipt_number", nullable = false, unique = true, length = 50)
    private String returnReceiptNumber;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.returnDate == null) {
            this.returnDate = LocalDateTime.now();
        }
    }
}
