package com.smartlibrary.service;

import com.smartlibrary.dto.circulation.IssueResponse;
import com.smartlibrary.dto.fine.FineResponse;
import com.smartlibrary.dto.member.MemberHistoryResponse;
import com.smartlibrary.dto.member.MemberRequest;
import com.smartlibrary.dto.member.MemberResponse;
import com.smartlibrary.dto.reservation.ReservationResponse;
import com.smartlibrary.entity.Member;
import com.smartlibrary.entity.Role;
import com.smartlibrary.entity.User;
import com.smartlibrary.enums.IssueStatus;
import com.smartlibrary.enums.MemberStatus;
import com.smartlibrary.enums.MemberType;
import com.smartlibrary.enums.RoleName;
import com.smartlibrary.enums.UserStatus;
import com.smartlibrary.exception.ConflictException;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final BookIssueRepository issueRepository;
    private final FineRepository fineRepository;
    private final ReservationRepository reservationRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public Page<MemberResponse> searchMembers(String query, MemberStatus status, Pageable pageable) {
        return memberRepository.searchMembers(query, status, pageable).map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public MemberResponse getMemberById(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + id));
        return mapToResponse(member);
    }

    @Transactional(readOnly = true)
    public MemberResponse getMemberByUserId(Long userId) {
        Member member = memberRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found for user id: " + userId));
        return mapToResponse(member);
    }

    @Transactional
    public MemberResponse createMember(MemberRequest request) {
        User user;
        if (request.getUserId() != null) {
            user = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + request.getUserId()));
        } else {
            String username = request.getUsername();
            if (username == null || username.isBlank()) {
                username = request.getEmail().split("@")[0] + "_" + UUID.randomUUID().toString().substring(0, 4);
            }
            if (userRepository.existsByUsername(username)) {
                throw new ConflictException("Username is already taken");
            }
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new ConflictException("Email is already registered");
            }

            Role memberRole = roleRepository.findByName(RoleName.ROLE_MEMBER)
                    .orElseThrow(() -> new ResourceNotFoundException("Role not found: ROLE_MEMBER"));

            user = User.builder()
                    .username(username)
                    .email(request.getEmail().trim().toLowerCase())
                    .password(passwordEncoder.encode(request.getPassword() != null ? request.getPassword() : "Member@123"))
                    .fullName(request.getFullName().trim())
                    .phone(request.getPhone())
                    .status(UserStatus.ACTIVE)
                    .roles(Collections.singleton(memberRole))
                    .build();
            user = userRepository.save(user);
        }

        String memberId = request.getMemberId();
        if (memberId == null || memberId.isBlank()) {
            memberId = "MEM-" + LocalDate.now().getYear() + "-" + String.format("%04d", user.getId());
        } else if (memberRepository.existsByMemberId(memberId)) {
            throw new ConflictException("Member ID '" + memberId + "' already exists");
        }

        Member member = Member.builder()
                .user(user)
                .memberId(memberId)
                .department(request.getDepartment())
                .courseDesignation(request.getCourseDesignation())
                .memberType(request.getMemberType() != null ? request.getMemberType() : MemberType.STUDENT)
                .maxBooksAllowed(request.getMaxBooksAllowed() != null ? request.getMaxBooksAllowed() : (request.getMemberType() == MemberType.FACULTY ? 8 : 4))
                .registrationDate(request.getRegistrationDate() != null ? request.getRegistrationDate() : LocalDate.now())
                .expiryDate(request.getExpiryDate() != null ? request.getExpiryDate() : LocalDate.now().plusYears(1))
                .status(request.getStatus() != null ? request.getStatus() : MemberStatus.ACTIVE)
                .build();

        Member saved = memberRepository.save(member);
        auditLogService.log("CREATE_MEMBER", "Member", saved.getId().toString(), "Created member: " + saved.getMemberId() + " (" + user.getFullName() + ")");
        return mapToResponse(saved);
    }

    @Transactional
    public MemberResponse updateMember(Long id, MemberRequest request) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + id));

        User user = member.getUser();
        if (request.getFullName() != null) user.setFullName(request.getFullName().trim());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getEmail() != null && !user.getEmail().equalsIgnoreCase(request.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new ConflictException("Email already taken");
            }
            user.setEmail(request.getEmail().trim().toLowerCase());
        }
        userRepository.save(user);

        if (request.getDepartment() != null) member.setDepartment(request.getDepartment());
        if (request.getCourseDesignation() != null) member.setCourseDesignation(request.getCourseDesignation());
        if (request.getMemberType() != null) member.setMemberType(request.getMemberType());
        if (request.getMaxBooksAllowed() != null) member.setMaxBooksAllowed(request.getMaxBooksAllowed());
        if (request.getExpiryDate() != null) member.setExpiryDate(request.getExpiryDate());
        if (request.getStatus() != null) member.setStatus(request.getStatus());

        Member updated = memberRepository.save(member);
        auditLogService.log("UPDATE_MEMBER", "Member", updated.getId().toString(), "Updated member: " + updated.getMemberId());
        return mapToResponse(updated);
    }

    @Transactional
    public MemberResponse changeStatus(Long id, MemberStatus status) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + id));

        member.setStatus(status);
        if (status == MemberStatus.INACTIVE || status == MemberStatus.SUSPENDED) {
            member.getUser().setStatus(UserStatus.SUSPENDED);
        } else if (status == MemberStatus.ACTIVE) {
            member.getUser().setStatus(UserStatus.ACTIVE);
        }
        userRepository.save(member.getUser());
        Member updated = memberRepository.save(member);

        auditLogService.log("CHANGE_MEMBER_STATUS", "Member", id.toString(), "Status changed to: " + status);
        return mapToResponse(updated);
    }

    @Transactional(readOnly = true)
    public MemberHistoryResponse getMemberHistory(Long memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + memberId));

        List<IssueResponse> currentIssues = issueRepository.findByMemberIdAndStatus(memberId, IssueStatus.ISSUED).stream()
                .map(this::mapIssueToResponse)
                .collect(Collectors.toList());

        List<IssueResponse> pastIssues = issueRepository.findByMemberIdAndStatus(memberId, IssueStatus.RETURNED).stream()
                .map(this::mapIssueToResponse)
                .collect(Collectors.toList());

        List<ReservationResponse> reservations = reservationRepository.findByMemberId(memberId).stream()
                .map(r -> ReservationResponse.builder()
                        .id(r.getId())
                        .reservationNumber(r.getReservationNumber())
                        .bookId(r.getBook().getId())
                        .bookTitle(r.getBook().getTitle())
                        .bookIsbn(r.getBook().getIsbn())
                        .bookCover(r.getBook().getCoverImage())
                        .memberId(member.getId())
                        .memberCode(member.getMemberId())
                        .memberName(member.getUser().getFullName())
                        .reservationDate(r.getReservationDate())
                        .expiryDate(r.getExpiryDate())
                        .queuePosition(r.getQueuePosition())
                        .status(r.getStatus())
                        .notes(r.getNotes())
                        .build())
                .collect(Collectors.toList());

        List<FineResponse> fines = fineRepository.findByMemberId(memberId).stream()
                .map(f -> FineResponse.builder()
                        .id(f.getId())
                        .fineNumber(f.getFineNumber())
                        .memberId(member.getId())
                        .memberCode(member.getMemberId())
                        .memberName(member.getUser().getFullName())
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
                        .build())
                .collect(Collectors.toList());

        return MemberHistoryResponse.builder()
                .member(mapToResponse(member))
                .currentIssues(currentIssues)
                .pastIssues(pastIssues)
                .reservations(reservations)
                .fines(fines)
                .build();
    }

    public MemberResponse mapToResponse(Member m) {
        long activeIssues = issueRepository.countByMemberIdAndStatus(m.getId(), IssueStatus.ISSUED);
        BigDecimal outstanding = fineRepository.sumOutstandingFinesByMemberId(m.getId());

        return MemberResponse.builder()
                .id(m.getId())
                .userId(m.getUser().getId())
                .username(m.getUser().getUsername())
                .fullName(m.getUser().getFullName())
                .email(m.getUser().getEmail())
                .phone(m.getUser().getPhone())
                .avatarUrl(m.getUser().getAvatarUrl())
                .memberId(m.getMemberId())
                .department(m.getDepartment())
                .courseDesignation(m.getCourseDesignation())
                .memberType(m.getMemberType())
                .maxBooksAllowed(m.getMaxBooksAllowed())
                .registrationDate(m.getRegistrationDate())
                .expiryDate(m.getExpiryDate())
                .status(m.getStatus())
                .activeIssuesCount(activeIssues)
                .outstandingFines(outstanding != null ? outstanding : BigDecimal.ZERO)
                .createdAt(m.getCreatedAt())
                .build();
    }

    private IssueResponse mapIssueToResponse(com.smartlibrary.entity.BookIssue i) {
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
                .notes(i.getNotes())
                .createdAt(i.getCreatedAt())
                .build();
    }
}
