package com.smartlibrary.service;

import com.smartlibrary.dto.fine.FineResponse;
import com.smartlibrary.dto.fine.PaymentRequest;
import com.smartlibrary.dto.fine.PaymentResponse;
import com.smartlibrary.dto.fine.WaiverRequest;
import com.smartlibrary.entity.Fine;
import com.smartlibrary.entity.FinePayment;
import com.smartlibrary.entity.User;
import com.smartlibrary.enums.FineStatus;
import com.smartlibrary.enums.NotificationType;
import com.smartlibrary.enums.PaymentMethod;
import com.smartlibrary.exception.BadRequestException;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.FinePaymentRepository;
import com.smartlibrary.repository.FineRepository;
import com.smartlibrary.repository.UserRepository;
import com.smartlibrary.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FineService {

    private final FineRepository fineRepository;
    private final FinePaymentRepository finePaymentRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public Page<FineResponse> searchFines(String query, FineStatus status, Pageable pageable) {
        return fineRepository.searchFines(query, status, pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public List<FineResponse> getMemberFines(Long memberId) {
        return fineRepository.findByMemberId(memberId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public FineResponse getFineById(Long id) {
        Fine fine = fineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Fine not found with id: " + id));
        return mapToResponse(fine);
    }

    @Transactional
    public PaymentResponse recordPayment(PaymentRequest request) {
        Fine fine = fineRepository.findById(request.getFineId())
                .orElseThrow(() -> new ResourceNotFoundException("Fine not found with id: " + request.getFineId()));

        if (fine.getStatus() == FineStatus.PAID || fine.getStatus() == FineStatus.WAIVED) {
            throw new BadRequestException("Fine is already settled (Status: " + fine.getStatus() + ")");
        }

        if (request.getAmount().compareTo(fine.getBalanceAmount()) > 0) {
            throw new BadRequestException("Payment amount (" + request.getAmount() + ") cannot exceed outstanding balance (" + fine.getBalanceAmount() + ")");
        }

        Long currentUserId = SecurityUtils.getCurrentUserId();
        if (SecurityUtils.hasRole("ROLE_MEMBER")) {
            if (!fine.getMember().getUser().getId().equals(currentUserId)) {
                throw new BadRequestException("You are only permitted to pay fines registered under your account");
            }
        }
        User receivedBy = (currentUserId != null) ? userRepository.findById(currentUserId).orElse(fine.getMember().getUser()) : fine.getMember().getUser();

        BigDecimal newPaidAmount = fine.getPaidAmount().add(request.getAmount());
        BigDecimal newBalance = fine.getBalanceAmount().subtract(request.getAmount());

        fine.setPaidAmount(newPaidAmount);
        fine.setBalanceAmount(newBalance);
        if (newBalance.compareTo(BigDecimal.ZERO) == 0) {
            fine.setStatus(FineStatus.PAID);
        } else {
            fine.setStatus(FineStatus.PARTIALLY_PAID);
        }

        fineRepository.save(fine);

        String receiptNumber = "PAY-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();

        FinePayment payment = FinePayment.builder()
                .receiptNumber(receiptNumber)
                .fine(fine)
                .member(fine.getMember())
                .amountPaid(request.getAmount())
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : PaymentMethod.CASH)
                .transactionReference(request.getTransactionReference())
                .receivedByUser(receivedBy)
                .paymentDate(LocalDateTime.now())
                .notes(request.getNotes())
                .build();

        FinePayment savedPayment = finePaymentRepository.save(payment);

        notificationService.sendNotification(
                fine.getMember().getUser().getId(),
                "Fine Payment Received",
                "Receipt #" + receiptNumber + ": Payment of ₹" + request.getAmount() + " was successfully recorded. Remaining fine balance: ₹" + newBalance + ".",
                NotificationType.FINE,
                "/member/fines"
        );

        if (SecurityUtils.hasRole("ROLE_MEMBER")) {
            notificationService.sendNotificationToStaff(
                    "Student Online Fee Settlement",
                    "Student " + fine.getMember().getUser().getFullName() + " paid ₹" + request.getAmount() + " online via " + payment.getPaymentMethod() + " (Receipt #" + receiptNumber + ").",
                    NotificationType.FINE,
                    "/admin/fines"
            );
        }

        auditLogService.log("FINE_PAYMENT", "FinePayment", savedPayment.getId().toString(),
                "Payment of " + request.getAmount() + " recorded for fine: " + fine.getFineNumber());

        return PaymentResponse.builder()
                .id(savedPayment.getId())
                .receiptNumber(receiptNumber)
                .fineId(fine.getId())
                .fineNumber(fine.getFineNumber())
                .memberId(fine.getMember().getId())
                .memberName(fine.getMember().getUser().getFullName())
                .amountPaid(request.getAmount())
                .remainingFineBalance(newBalance)
                .fineStatus(fine.getStatus())
                .paymentMethod(payment.getPaymentMethod())
                .transactionReference(payment.getTransactionReference())
                .receivedByName(receivedBy.getFullName())
                .paymentDate(payment.getPaymentDate())
                .notes(payment.getNotes())
                .build();
    }

    @Transactional
    public void sendPaymentRequest(Long fineId) {
        Fine fine = fineRepository.findById(fineId)
                .orElseThrow(() -> new ResourceNotFoundException("Fine not found with id: " + fineId));

        if (fine.getStatus() == FineStatus.PAID || fine.getStatus() == FineStatus.WAIVED) {
            throw new BadRequestException("Fine is already settled (Status: " + fine.getStatus() + ")");
        }

        String bookTitle = (fine.getIssue() != null && fine.getIssue().getBookCopy() != null && fine.getIssue().getBookCopy().getBook() != null)
                ? fine.getIssue().getBookCopy().getBook().getTitle()
                : "Library Circulation Item";

        notificationService.sendNotification(
                fine.getMember().getUser().getId(),
                "Payment Due Notice: Library Overdue Fine",
                "Official Notice: You have an outstanding fine of ₹" + fine.getBalanceAmount() + " for '" + bookTitle + "' (Fine #" + fine.getFineNumber() + "). Please settle online via your student portal.",
                NotificationType.FINE,
                "/member/fines"
        );

        auditLogService.log("PAYMENT_REQUEST_SENT", "Fine", fineId.toString(),
                "Sent payment notice for fine " + fine.getFineNumber() + " to student " + fine.getMember().getUser().getFullName());
    }

    @Transactional
    public FineResponse waiveFine(Long id, WaiverRequest request) {
        Fine fine = fineRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Fine not found with id: " + id));

        if (fine.getStatus() == FineStatus.PAID || fine.getStatus() == FineStatus.WAIVED) {
            throw new BadRequestException("Fine is already settled (Status: " + fine.getStatus() + ")");
        }

        Long currentUserId = SecurityUtils.getCurrentUserId();
        User waivedBy = (currentUserId != null) ? userRepository.findById(currentUserId).orElse(null) : null;

        fine.setStatus(FineStatus.WAIVED);
        fine.setBalanceAmount(BigDecimal.ZERO);
        fine.setWaivedByUser(waivedBy);
        fine.setWaivedReason(request.getReason());

        Fine updated = fineRepository.save(fine);

        notificationService.sendNotification(
                fine.getMember().getUser().getId(),
                "Fine Waived",
                "Your fine of ₹" + fine.getAmount() + " has been waived by library administration. Reason: " + request.getReason(),
                NotificationType.FINE,
                "/member/fines"
        );

        auditLogService.log("WAIVE_FINE", "Fine", id.toString(), "Waived fine " + fine.getFineNumber() + ". Reason: " + request.getReason());
        return mapToResponse(updated);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getFinePayments(Long fineId) {
        return finePaymentRepository.findByFineId(fineId).stream()
                .map(p -> PaymentResponse.builder()
                        .id(p.getId())
                        .receiptNumber(p.getReceiptNumber())
                        .fineId(p.getFine().getId())
                        .fineNumber(p.getFine().getFineNumber())
                        .memberId(p.getMember().getId())
                        .memberName(p.getMember().getUser().getFullName())
                        .amountPaid(p.getAmountPaid())
                        .remainingFineBalance(p.getFine().getBalanceAmount())
                        .fineStatus(p.getFine().getStatus())
                        .paymentMethod(p.getPaymentMethod())
                        .transactionReference(p.getTransactionReference())
                        .receivedByName(p.getReceivedByUser().getFullName())
                        .paymentDate(p.getPaymentDate())
                        .notes(p.getNotes())
                        .build())
                .collect(Collectors.toList());
    }

    public FineResponse mapToResponse(Fine f) {
        return FineResponse.builder()
                .id(f.getId())
                .fineNumber(f.getFineNumber())
                .memberId(f.getMember().getId())
                .memberCode(f.getMember().getMemberId())
                .memberName(f.getMember().getUser().getFullName())
                .issueId(f.getIssue() != null ? f.getIssue().getId() : null)
                .issueNumber(f.getIssue() != null ? f.getIssue().getIssueNumber() : null)
                .bookTitle(f.getIssue() != null ? f.getIssue().getBookCopy().getBook().getTitle() : null)
                .fineType(f.getFineType())
                .amount(f.getAmount())
                .paidAmount(f.getPaidAmount())
                .balanceAmount(f.getBalanceAmount())
                .status(f.getStatus())
                .waivedByName(f.getWaivedByUser() != null ? f.getWaivedByUser().getFullName() : null)
                .waivedReason(f.getWaivedReason())
                .notes(f.getNotes())
                .createdAt(f.getCreatedAt())
                .build();
    }
}
