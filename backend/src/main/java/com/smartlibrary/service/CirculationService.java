package com.smartlibrary.service;

import com.smartlibrary.dto.circulation.*;
import com.smartlibrary.entity.*;
import com.smartlibrary.enums.*;
import com.smartlibrary.exception.BadRequestException;
import com.smartlibrary.exception.ConflictException;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.*;
import com.smartlibrary.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CirculationService {

    private final BookIssueRepository issueRepository;
    private final BookReturnRepository returnRepository;
    private final RenewalRepository renewalRepository;
    private final BookCopyRepository bookCopyRepository;
    private final MemberRepository memberRepository;
    private final UserRepository userRepository;
    private final FineRepository fineRepository;
    private final ReservationRepository reservationRepository;
    private final BookService bookService;
    private final SettingService settingService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    @Transactional
    public IssueResponse issueBook(IssueRequest request) {
        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getMemberId()));

        if (member.getStatus() != MemberStatus.ACTIVE) {
            throw new BadRequestException("Member account is not active (Status: " + member.getStatus() + ")");
        }

        BigDecimal unpaidFines = fineRepository.sumOutstandingFinesByMemberId(member.getId());
        BigDecimal maxFineSetting = settingService.getBigDecimalSetting("MAX_FINE_AMOUNT", new BigDecimal("500.00"));
        if (unpaidFines != null && unpaidFines.compareTo(maxFineSetting) >= 0) {
            throw new BadRequestException("Borrowing Blocked: Student has unpaid library dues of ₹" + unpaidFines + 
                    " reaching the ceiling threshold (₹" + maxFineSetting + "). Outstanding fines must be settled before new books can be checked out.");
        }

        long activeLoans = issueRepository.countByMemberIdAndStatus(member.getId(), IssueStatus.ISSUED);
        if (activeLoans >= member.getMaxBooksAllowed()) {
            throw new BadRequestException("Member has reached the maximum borrowing limit of " + member.getMaxBooksAllowed() + " books.");
        }

        BookCopy copy = bookCopyRepository.findById(request.getBookCopyId())
                .orElseThrow(() -> new ResourceNotFoundException("Book copy not found with id: " + request.getBookCopyId()));

        if (copy.getStatus() != CopyStatus.AVAILABLE) {
            throw new ConflictException("Book copy " + copy.getAccessionNumber() + " is not available for issue (Status: " + copy.getStatus() + ")");
        }

        if (issueRepository.existsByBookCopyIdAndStatus(copy.getId(), IssueStatus.ISSUED)) {
            throw new ConflictException("This book copy is already actively issued");
        }

        Long currentUserId = SecurityUtils.getCurrentUserId();
        User issuer = (currentUserId != null) ? userRepository.findById(currentUserId).orElse(member.getUser()) : member.getUser();

        int loanDays = settingService.getIntSetting("DEFAULT_LOAN_PERIOD_DAYS", 14);
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime dueDate = request.getDueDate() != null ? request.getDueDate() : now.plusDays(loanDays);

        String issueNumber = "ISS-" + now.format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();

        BookIssue issue = BookIssue.builder()
                .issueNumber(issueNumber)
                .bookCopy(copy)
                .member(member)
                .issuedByUser(issuer)
                .issueDate(now)
                .dueDate(dueDate)
                .status(IssueStatus.ISSUED)
                .renewalCount(0)
                .notes(request.getNotes())
                .build();

        BookIssue savedIssue = issueRepository.save(issue);

        // Update physical copy status
        copy.setStatus(CopyStatus.ISSUED);
        bookCopyRepository.save(copy);
        bookService.updateBookCopyCounts(copy.getBook().getId());

        // Notify member
        notificationService.sendNotification(
                member.getUser().getId(),
                "Book Issued Successfully",
                "You have borrowed '" + copy.getBook().getTitle() + "'. Due date is " + dueDate.format(DateTimeFormatter.ofPattern("MMM dd, yyyy")) + ".",
                NotificationType.ISSUE,
                "/member/borrowed"
        );

        auditLogService.log("ISSUE_BOOK", "BookIssue", savedIssue.getId().toString(),
                "Issued book '" + copy.getBook().getTitle() + "' (" + copy.getAccessionNumber() + ") to " + member.getMemberId());

        return mapToResponse(savedIssue);
    }

    @Transactional
    public ReturnResponse returnBook(ReturnRequest request) {
        BookIssue issue = issueRepository.findById(request.getIssueId())
                .orElseThrow(() -> new ResourceNotFoundException("Issue transaction not found with id: " + request.getIssueId()));

        if (issue.getStatus() == IssueStatus.RETURNED) {
            throw new BadRequestException("This book issue has already been returned");
        }

        Long currentUserId = SecurityUtils.getCurrentUserId();
        User returnedByUser = (currentUserId != null) ? userRepository.findById(currentUserId).orElse(issue.getIssuedByUser()) : issue.getIssuedByUser();

        LocalDateTime returnDate = LocalDateTime.now();
        long overdueDays = 0;
        if (returnDate.isAfter(issue.getDueDate())) {
            overdueDays = Duration.between(issue.getDueDate(), returnDate).toDays();
            if (overdueDays == 0) overdueDays = 1; // At least 1 day overdue if past due time
        }

        BigDecimal fineRate = settingService.getBigDecimalSetting("FINE_PER_DAY", new BigDecimal("5.00"));
        BigDecimal maxFine = settingService.getBigDecimalSetting("MAX_FINE_AMOUNT", new BigDecimal("500.00"));

        BigDecimal calculatedFine = fineRate.multiply(BigDecimal.valueOf(overdueDays));
        if (calculatedFine.compareTo(maxFine) > 0) {
            calculatedFine = maxFine;
        }

        if (request.getDamageFineAmount() != null && request.getDamageFineAmount().compareTo(BigDecimal.ZERO) > 0) {
            calculatedFine = calculatedFine.add(request.getDamageFineAmount());
        }

        // Close the issue record
        issue.setReturnDate(returnDate);
        issue.setStatus(IssueStatus.RETURNED);
        issueRepository.save(issue);

        // Update copy status & condition
        BookCopy copy = issue.getBookCopy();
        BookCondition returnCondition = request.getConditionOnReturn() != null ? request.getConditionOnReturn() : copy.getCondition();
        copy.setCondition(returnCondition);

        if (returnCondition == BookCondition.DAMAGED) {
            copy.setStatus(CopyStatus.DAMAGED);
        } else {
            copy.setStatus(CopyStatus.AVAILABLE);
        }
        bookCopyRepository.save(copy);
        bookService.updateBookCopyCounts(copy.getBook().getId());

        String receiptNumber = "RET-" + returnDate.format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();

        BookReturn bookReturn = BookReturn.builder()
                .issue(issue)
                .returnedByUser(returnedByUser)
                .returnDate(returnDate)
                .overdueDays((int) overdueDays)
                .fineAmount(calculatedFine)
                .conditionOnReturn(returnCondition)
                .returnReceiptNumber(receiptNumber)
                .notes(request.getNotes())
                .build();

        BookReturn savedReturn = returnRepository.save(bookReturn);

        // If fine applies, create Fine record
        Long fineId = null;
        String fineNumber = null;
        if (calculatedFine.compareTo(BigDecimal.ZERO) > 0) {
            fineNumber = "FIN-" + returnDate.format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();
            Fine fine = Fine.builder()
                    .fineNumber(fineNumber)
                    .member(issue.getMember())
                    .issue(issue)
                    .fineType(overdueDays > 0 ? FineType.OVERDUE : FineType.DAMAGE)
                    .amount(calculatedFine)
                    .paidAmount(BigDecimal.ZERO)
                    .balanceAmount(calculatedFine)
                    .status(FineStatus.PENDING)
                    .notes("Overdue: " + overdueDays + " days. " + (request.getNotes() != null ? request.getNotes() : ""))
                    .build();
            Fine savedFine = fineRepository.save(fine);
            fineId = savedFine.getId();

            notificationService.sendNotification(
                    issue.getMember().getUser().getId(),
                    "Overdue Fine Incurred",
                    "A fine of ₹" + calculatedFine + " has been recorded for late return of '" + copy.getBook().getTitle() + "'.",
                    NotificationType.FINE,
                    "/member/fines"
            );
        }

        // Check if there are active reservations waiting for this book
        List<Reservation> waitingReservations = reservationRepository
                .findByBookIdAndStatusOrderByQueuePositionAsc(copy.getBook().getId(), ReservationStatus.APPROVED);

        if (!waitingReservations.isEmpty()) {
            Reservation nextReservation = waitingReservations.get(0);
            nextReservation.setStatus(ReservationStatus.READY_FOR_PICKUP);
            nextReservation.setExpiryDate(LocalDateTime.now().plusDays(settingService.getIntSetting("RESERVATION_EXPIRY_DAYS", 3)));
            reservationRepository.save(nextReservation);

            notificationService.sendNotification(
                    nextReservation.getMember().getUser().getId(),
                    "Reserved Book Ready for Pickup",
                    "Your reserved book '" + copy.getBook().getTitle() + "' is now ready for pickup at the library circulation desk.",
                    NotificationType.RESERVATION,
                    "/member/reservations"
            );
        }

        // Notify member of return
        notificationService.sendNotification(
                issue.getMember().getUser().getId(),
                "Book Returned Successfully",
                "Receipt #" + receiptNumber + ": '" + copy.getBook().getTitle() + "' was successfully processed as returned.",
                NotificationType.RETURN,
                "/member/history"
        );

        auditLogService.log("RETURN_BOOK", "BookReturn", savedReturn.getId().toString(),
                "Returned book '" + copy.getBook().getTitle() + "' (" + copy.getAccessionNumber() + ") by " + issue.getMember().getMemberId());

        return ReturnResponse.builder()
                .id(savedReturn.getId())
                .issueId(issue.getId())
                .issueNumber(issue.getIssueNumber())
                .bookTitle(copy.getBook().getTitle())
                .accessionNumber(copy.getAccessionNumber())
                .memberName(issue.getMember().getUser().getFullName())
                .returnReceiptNumber(receiptNumber)
                .returnDate(returnDate)
                .overdueDays((int) overdueDays)
                .fineAmount(calculatedFine)
                .conditionOnReturn(returnCondition)
                .notes(request.getNotes())
                .fineId(fineId)
                .fineNumber(fineNumber)
                .build();
    }

    @Transactional
    public RenewalResponse requestRenewal(RenewalRequest request) {
        BookIssue issue = issueRepository.findById(request.getIssueId())
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found with id: " + request.getIssueId()));

        if (issue.getStatus() != IssueStatus.ISSUED) {
            throw new BadRequestException("Only currently issued books can be renewed");
        }

        int maxRenewals = settingService.getIntSetting("MAX_RENEWALS_ALLOWED", 2);
        if (issue.getRenewalCount() >= maxRenewals) {
            throw new BadRequestException("Maximum renewal limit reached (" + maxRenewals + " renewals already completed)");
        }

        boolean allowIfOverdue = settingService.getBooleanSetting("ALLOW_RENEWAL_IF_OVERDUE", false);
        if (!allowIfOverdue && LocalDateTime.now().isAfter(issue.getDueDate())) {
            throw new BadRequestException("Renewal is not allowed for overdue books per library policy");
        }

        // Check if book has reservations
        boolean hasReservations = !reservationRepository.findByBookIdAndStatusOrderByQueuePositionAsc(
                issue.getBookCopy().getBook().getId(), ReservationStatus.APPROVED).isEmpty();
        if (hasReservations) {
            throw new BadRequestException("Renewal cannot be approved because another member has reserved this book");
        }

        int loanDays = settingService.getIntSetting("DEFAULT_LOAN_PERIOD_DAYS", 14);
        LocalDateTime newDueDate = issue.getDueDate().plusDays(loanDays);

        String renewalNumber = "REN-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();

        Renewal renewal = Renewal.builder()
                .renewalNumber(renewalNumber)
                .issue(issue)
                .member(issue.getMember())
                .requestDate(LocalDateTime.now())
                .oldDueDate(issue.getDueDate())
                .newDueDate(newDueDate)
                .status(RenewalStatus.PENDING)
                .remarks(request.getRemarks())
                .build();

        Renewal saved = renewalRepository.save(renewal);

        notificationService.sendNotification(
                issue.getMember().getUser().getId(),
                "Renewal Requested",
                "Your renewal request for '" + issue.getBookCopy().getBook().getTitle() + "' has been submitted for librarian approval.",
                NotificationType.RENEWAL,
                "/member/renewals"
        );

        auditLogService.log("REQUEST_RENEWAL", "Renewal", saved.getId().toString(), "Requested renewal for issue: " + issue.getIssueNumber());
        return mapRenewalToResponse(saved);
    }

    @Transactional
    public RenewalResponse processRenewal(Long renewalId, boolean approve, String remarks) {
        Renewal renewal = renewalRepository.findById(renewalId)
                .orElseThrow(() -> new ResourceNotFoundException("Renewal not found with id: " + renewalId));

        if (renewal.getStatus() != RenewalStatus.PENDING) {
            throw new BadRequestException("Renewal is already processed (Status: " + renewal.getStatus() + ")");
        }

        Long currentUserId = SecurityUtils.getCurrentUserId();
        User processor = (currentUserId != null) ? userRepository.findById(currentUserId).orElse(null) : null;

        renewal.setProcessedByUser(processor);
        renewal.setProcessedDate(LocalDateTime.now());
        if (remarks != null && !remarks.isBlank()) {
            renewal.setRemarks(remarks);
        }

        BookIssue issue = renewal.getIssue();

        if (approve) {
            renewal.setStatus(RenewalStatus.APPROVED);
            issue.setDueDate(renewal.getNewDueDate());
            issue.setRenewalCount(issue.getRenewalCount() + 1);
            issueRepository.save(issue);

            notificationService.sendNotification(
                    renewal.getMember().getUser().getId(),
                    "Renewal Approved",
                    "Your renewal for '" + issue.getBookCopy().getBook().getTitle() + "' was approved! New due date is " + renewal.getNewDueDate().format(DateTimeFormatter.ofPattern("MMM dd, yyyy")) + ".",
                    NotificationType.RENEWAL,
                    "/member/borrowed"
            );
            auditLogService.log("APPROVE_RENEWAL", "Renewal", renewalId.toString(), "Approved renewal for issue: " + issue.getIssueNumber());
        } else {
            renewal.setStatus(RenewalStatus.REJECTED);
            notificationService.sendNotification(
                    renewal.getMember().getUser().getId(),
                    "Renewal Request Rejected",
                    "Your renewal request for '" + issue.getBookCopy().getBook().getTitle() + "' was rejected. Reason: " + remarks,
                    NotificationType.RENEWAL,
                    "/member/borrowed"
            );
            auditLogService.log("REJECT_RENEWAL", "Renewal", renewalId.toString(), "Rejected renewal for issue: " + issue.getIssueNumber());
        }

        Renewal saved = renewalRepository.save(renewal);
        return mapRenewalToResponse(saved);
    }

    @Transactional(readOnly = true)
    public Page<IssueResponse> searchIssues(String query, IssueStatus status, Pageable pageable) {
        return issueRepository.searchIssues(query, status, pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public IssueResponse getIssueById(Long id) {
        BookIssue issue = issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found with id: " + id));
        return mapToResponse(issue);
    }

    @Transactional(readOnly = true)
    public Page<RenewalResponse> getRenewals(RenewalStatus status, Pageable pageable) {
        if (status != null) {
            return renewalRepository.findByStatus(status, pageable).map(this::mapRenewalToResponse);
        }
        return renewalRepository.findAll(pageable).map(this::mapRenewalToResponse);
    }

    public IssueResponse mapToResponse(BookIssue i) {
        long overdueDays = 0;
        BigDecimal calculatedFine = BigDecimal.ZERO;
        if (i.getStatus() == IssueStatus.ISSUED && LocalDateTime.now().isAfter(i.getDueDate())) {
            overdueDays = Duration.between(i.getDueDate(), LocalDateTime.now()).toDays();
            if (overdueDays == 0) overdueDays = 1;
            BigDecimal rate = settingService.getBigDecimalSetting("FINE_PER_DAY", new BigDecimal("5.00"));
            calculatedFine = rate.multiply(BigDecimal.valueOf(overdueDays));
        }

        return IssueResponse.builder()
                .id(i.getId())
                .issueNumber(i.getIssueNumber())
                .bookCopyId(i.getBookCopy().getId())
                .accessionNumber(i.getBookCopy().getAccessionNumber())
                .bookId(i.getBookCopy().getBook().getId())
                .bookTitle(i.getBookCopy().getBook().getTitle())
                .bookIsbn(i.getBookCopy().getBook().getIsbn())
                .bookCover(i.getBookCopy().getBook().getCoverImage())
                .memberId(i.getMember().getId())
                .memberCode(i.getMember().getMemberId())
                .memberName(i.getMember().getUser().getFullName())
                .memberEmail(i.getMember().getUser().getEmail())
                .issuedByUserId(i.getIssuedByUser().getId())
                .issuedByUserName(i.getIssuedByUser().getFullName())
                .issueDate(i.getIssueDate())
                .dueDate(i.getDueDate())
                .returnDate(i.getReturnDate())
                .status(i.getStatus())
                .renewalCount(i.getRenewalCount())
                .overdueDays((int) overdueDays)
                .calculatedFine(calculatedFine)
                .notes(i.getNotes())
                .createdAt(i.getCreatedAt())
                .build();
    }

    public RenewalResponse mapRenewalToResponse(Renewal r) {
        return RenewalResponse.builder()
                .id(r.getId())
                .renewalNumber(r.getRenewalNumber())
                .issueId(r.getIssue().getId())
                .issueNumber(r.getIssue().getIssueNumber())
                .bookTitle(r.getIssue().getBookCopy().getBook().getTitle())
                .accessionNumber(r.getIssue().getBookCopy().getAccessionNumber())
                .memberId(r.getMember().getId())
                .memberName(r.getMember().getUser().getFullName())
                .requestDate(r.getRequestDate())
                .oldDueDate(r.getOldDueDate())
                .newDueDate(r.getNewDueDate())
                .status(r.getStatus())
                .processedByName(r.getProcessedByUser() != null ? r.getProcessedByUser().getFullName() : null)
                .processedDate(r.getProcessedDate())
                .remarks(r.getRemarks())
                .build();
    }
}
