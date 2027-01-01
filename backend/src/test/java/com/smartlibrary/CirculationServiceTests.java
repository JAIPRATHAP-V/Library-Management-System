package com.smartlibrary;

import com.smartlibrary.dto.circulation.IssueRequest;
import com.smartlibrary.dto.circulation.IssueResponse;
import com.smartlibrary.entity.*;
import com.smartlibrary.enums.*;
import com.smartlibrary.exception.BadRequestException;
import com.smartlibrary.exception.ConflictException;
import com.smartlibrary.repository.*;
import com.smartlibrary.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CirculationServiceTests {

    @Mock
    private BookIssueRepository issueRepository;
    @Mock
    private BookReturnRepository returnRepository;
    @Mock
    private RenewalRepository renewalRepository;
    @Mock
    private BookCopyRepository bookCopyRepository;
    @Mock
    private MemberRepository memberRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private FineRepository fineRepository;
    @Mock
    private ReservationRepository reservationRepository;
    @Mock
    private BookService bookService;
    @Mock
    private SettingService settingService;
    @Mock
    private NotificationService notificationService;
    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private CirculationService circulationService;

    private Member mockMember;
    private Book mockBook;
    private BookCopy mockCopy;

    @BeforeEach
    void setUp() {
        User user = User.builder().id(1L).fullName("Test Student").email("test@school.edu").build();
        mockMember = Member.builder()
                .id(1L)
                .user(user)
                .memberId("MEM-001")
                .status(MemberStatus.ACTIVE)
                .maxBooksAllowed(3)
                .registrationDate(LocalDate.now())
                .expiryDate(LocalDate.now().plusYears(1))
                .build();

        mockBook = Book.builder().id(10L).title("Clean Architecture").isbn("978-0134494166").build();
        mockCopy = BookCopy.builder()
                .id(100L)
                .book(mockBook)
                .accessionNumber("ACC-001")
                .status(CopyStatus.AVAILABLE)
                .build();
    }

    @Test
    @DisplayName("Successfully issue available book copy to active member")
    void testIssueBookSuccess() {
        when(memberRepository.findById(1L)).thenReturn(Optional.of(mockMember));
        when(issueRepository.countByMemberIdAndStatus(1L, IssueStatus.ISSUED)).thenReturn(1L);
        when(bookCopyRepository.findById(100L)).thenReturn(Optional.of(mockCopy));
        when(issueRepository.existsByBookCopyIdAndStatus(100L, IssueStatus.ISSUED)).thenReturn(false);
        when(settingService.getIntSetting("DEFAULT_LOAN_PERIOD_DAYS", 14)).thenReturn(14);
        when(issueRepository.save(any(BookIssue.class))).thenAnswer(invocation -> {
            BookIssue i = invocation.getArgument(0);
            i.setId(500L);
            return i;
        });

        IssueRequest request = IssueRequest.builder().memberId(1L).bookCopyId(100L).build();
        IssueResponse response = circulationService.issueBook(request);

        assertNotNull(response);
        assertEquals("Clean Architecture", response.getBookTitle());
        assertEquals("ACC-001", response.getAccessionNumber());
        assertEquals(CopyStatus.ISSUED, mockCopy.getStatus());
        verify(bookCopyRepository).save(mockCopy);
    }

    @Test
    @DisplayName("Prevent book issue if member borrowing limit is exceeded")
    void testIssueBookBorrowingLimitExceeded() {
        when(memberRepository.findById(1L)).thenReturn(Optional.of(mockMember));
        when(issueRepository.countByMemberIdAndStatus(1L, IssueStatus.ISSUED)).thenReturn(3L); // Max is 3

        IssueRequest request = IssueRequest.builder().memberId(1L).bookCopyId(100L).build();
        assertThrows(BadRequestException.class, () -> circulationService.issueBook(request));
    }

    @Test
    @DisplayName("Prevent book issue if copy is already issued or unavailable")
    void testIssueBookUnavailableCopy() {
        mockCopy.setStatus(CopyStatus.ISSUED);
        when(memberRepository.findById(1L)).thenReturn(Optional.of(mockMember));
        when(issueRepository.countByMemberIdAndStatus(1L, IssueStatus.ISSUED)).thenReturn(0L);
        when(bookCopyRepository.findById(100L)).thenReturn(Optional.of(mockCopy));

        IssueRequest request = IssueRequest.builder().memberId(1L).bookCopyId(100L).build();
        assertThrows(ConflictException.class, () -> circulationService.issueBook(request));
    }
}
