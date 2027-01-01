package com.smartlibrary.config;

import com.smartlibrary.entity.*;
import com.smartlibrary.enums.*;
import com.smartlibrary.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final MemberRepository memberRepository;
    private final LibrarianRepository librarianRepository;
    private final CategoryRepository categoryRepository;
    private final AuthorRepository authorRepository;
    private final PublisherRepository publisherRepository;
    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final BookIssueRepository issueRepository;
    private final BookReturnRepository returnRepository;
    private final ReservationRepository reservationRepository;
    private final FineRepository fineRepository;
    private final LibrarySettingRepository settingRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        log.info("Checking and initializing default database seed data...");

        // 1. Roles
        Role adminRole = initRole(RoleName.ROLE_ADMIN, "System Administrator");
        Role librarianRole = initRole(RoleName.ROLE_LIBRARIAN, "Librarian staff");
        Role memberRole = initRole(RoleName.ROLE_MEMBER, "Library Member");

        // 2. Settings
        initSetting("LIBRARY_NAME", "Apex University Smart Central Library", "Official institution library name");
        initSetting("DEFAULT_LOAN_PERIOD_DAYS", "14", "Standard borrowing period in days");
        initSetting("FINE_PER_DAY", "5.00", "Overdue fine rate per day");
        initSetting("MAX_FINE_AMOUNT", "500.00", "Maximum cap for single fine");
        initSetting("MAX_BOOKS_STUDENT", "4", "Maximum allowed books for student members");
        initSetting("MAX_BOOKS_FACULTY", "8", "Maximum allowed books for faculty members");
        initSetting("MAX_RENEWALS_ALLOWED", "2", "Max renewals permitted per loan");
        initSetting("RESERVATION_EXPIRY_DAYS", "3", "Days reserved book is held for pickup");
        initSetting("ALLOW_RENEWAL_IF_OVERDUE", "false", "Allow renewal if already overdue");
        initSetting("ALLOW_RENEWAL_IF_RESERVED", "false", "Allow renewal if reserved by another");

        // 3. Admin User
        if (!userRepository.existsByUsername("admin")) {
            User admin = User.builder()
                    .username("admin")
                    .email("admin@smartlibrary.com")
                    .password(passwordEncoder.encode("Admin@123"))
                    .fullName("Chief Administrator")
                    .phone("+1 555-0100")
                    .status(UserStatus.ACTIVE)
                    .roles(Collections.singleton(adminRole))
                    .build();
            userRepository.save(admin);
            log.info("Seeded default Admin user: admin / Admin@123");
        }

        // 4. Librarian User
        if (!userRepository.existsByUsername("librarian")) {
            User libUser = User.builder()
                    .username("librarian")
                    .email("librarian@smartlibrary.com")
                    .password(passwordEncoder.encode("Librarian@123"))
                    .fullName("Eleanor Vance")
                    .phone("+1 555-0101")
                    .status(UserStatus.ACTIVE)
                    .roles(Collections.singleton(librarianRole))
                    .build();
            User savedLib = userRepository.save(libUser);

            Librarian librarian = Librarian.builder()
                    .user(savedLib)
                    .employeeId("EMP-LIB-001")
                    .department("Library Circulation")
                    .qualification("Master of Library & Information Science")
                    .joiningDate(LocalDate.now().minusYears(2))
                    .status(UserStatus.ACTIVE)
                    .build();
            librarianRepository.save(librarian);
            log.info("Seeded default Librarian user: librarian / Librarian@123");
        }

        // 5. Student Members
        Member student1 = initStudent("student1", "student1@smartlibrary.com", "Student@123", "Alex Mercer", "MEM-2024-001", "Computer Science", memberRole);
        Member student2 = initStudent("student2", "student2@smartlibrary.com", "Student@123", "Clara Oswald", "MEM-2024-002", "Information Technology", memberRole);

        // 6. Categories
        Category cs = initCategory("Computer Science", "CS", "Algorithms, Data Structures, Networks & Architecture");
        Category ai = initCategory("Artificial Intelligence", "AI", "Machine Learning, Deep Learning & Robotics");
        Category se = initCategory("Software Engineering", "SE", "Software Architecture, Clean Code & Agile");
        Category math = initCategory("Mathematics", "MATH", "Discrete Mathematics, Linear Algebra & Calculus");
        Category lit = initCategory("Literature", "LIT", "World Classics, Fiction & Academic Writing");

        // 7. Authors
        Author bob = initAuthor("Robert C. Martin", "Author of Clean Code and Clean Architecture", "American");
        Author josh = initAuthor("Joshua Bloch", "Author of Effective Java and Java Platform Architect", "American");
        Author clrs = initAuthor("Thomas H. Cormen", "Co-author of Introduction to Algorithms", "American");
        Author russell = initAuthor("Stuart Russell", "Co-author of Artificial Intelligence: A Modern Approach", "British");

        // 8. Publishers
        Publisher pearson = initPublisher("Pearson Education", "info@pearson.com", "https://www.pearson.com");
        Publisher oreilly = initPublisher("O'Reilly Media", "info@oreilly.com", "https://www.oreilly.com");
        Publisher mit = initPublisher("MIT Press", "mitpress@mit.edu", "https://mitpress.mit.edu");

        // 9. Books & Copies
        Book book1 = initBook("978-0132350884", "Clean Code: A Handbook of Agile Software Craftsmanship",
                se, pearson, Set.of(bob), 2008, "English", "1st Edition",
                "Even bad code can function. But if code isn't clean, it can bring a development organization to its knees.",
                "https://images.unsplash.com/photo-1532012164546-f432f2e3edd4?w=500&auto=format&fit=crop&q=60",
                "Shelf A-12", new BigDecimal("45.00"), 3);

        Book book2 = initBook("978-0134685991", "Effective Java",
                cs, pearson, Set.of(josh), 2017, "English", "3rd Edition",
                "The definitive guide to best practices in the Java programming language.",
                "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60",
                "Shelf B-04", new BigDecimal("55.00"), 3);

        Book book3 = initBook("978-0262033848", "Introduction to Algorithms (CLRS)",
                cs, mit, Set.of(clrs), 2009, "English", "3rd Edition",
                "A comprehensive textbook covering a broad range of algorithms in depth yet makes their design and analysis accessible.",
                "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&auto=format&fit=crop&q=60",
                "Shelf C-01", new BigDecimal("95.00"), 2);

        Book book4 = initBook("978-0136042594", "Artificial Intelligence: A Modern Approach",
                ai, pearson, Set.of(russell), 2020, "English", "4th Edition",
                "The most comprehensive, up-to-date introduction to the theory and practice of artificial intelligence.",
                "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&auto=format&fit=crop&q=60",
                "Shelf D-08", new BigDecimal("110.00"), 2);

        // 10. Sample Transactions for Live Dashboards
        if (issueRepository.count() == 0 && student1 != null) {
            List<BookCopy> copies1 = bookCopyRepository.findByBookId(book1.getId());
            if (!copies1.isEmpty()) {
                BookCopy copyToIssue = copies1.get(0);
                User adminUser = userRepository.findByUsername("admin").orElse(student1.getUser());

                BookIssue issue1 = BookIssue.builder()
                        .issueNumber("ISS-20241101-001")
                        .bookCopy(copyToIssue)
                        .member(student1)
                        .issuedByUser(adminUser)
                        .issueDate(LocalDateTime.now().minusDays(5))
                        .dueDate(LocalDateTime.now().plusDays(9))
                        .status(IssueStatus.ISSUED)
                        .renewalCount(0)
                        .notes("First semester textbook circulation")
                        .build();
                issueRepository.save(issue1);
                copyToIssue.setStatus(CopyStatus.ISSUED);
                bookCopyRepository.save(copyToIssue);

                // Overdue sample issue
                if (copies1.size() > 1 && student2 != null) {
                    BookCopy overdueCopy = copies1.get(1);
                    BookIssue issue2 = BookIssue.builder()
                            .issueNumber("ISS-20241015-002")
                            .bookCopy(overdueCopy)
                            .member(student2)
                            .issuedByUser(adminUser)
                            .issueDate(LocalDateTime.now().minusDays(20))
                            .dueDate(LocalDateTime.now().minusDays(6))
                            .status(IssueStatus.ISSUED)
                            .renewalCount(0)
                            .notes("Reference material")
                            .build();
                    issueRepository.save(issue2);
                    overdueCopy.setStatus(CopyStatus.ISSUED);
                    bookCopyRepository.save(overdueCopy);
                }

                // Sample Fine for overdue
                Fine sampleFine = Fine.builder()
                        .fineNumber("FIN-20241028-001")
                        .member(student2)
                        .fineType(FineType.OVERDUE)
                        .amount(new BigDecimal("30.00"))
                        .paidAmount(BigDecimal.ZERO)
                        .balanceAmount(new BigDecimal("30.00"))
                        .status(FineStatus.PENDING)
                        .notes("6 days overdue at ₹5/day")
                        .build();
                fineRepository.save(sampleFine);

                // Sample Reservation
                Reservation sampleReservation = Reservation.builder()
                        .reservationNumber("RES-20241102-001")
                        .book(book3)
                        .member(student1)
                        .reservationDate(LocalDateTime.now().minusDays(1))
                        .expiryDate(LocalDateTime.now().plusDays(2))
                        .queuePosition(1)
                        .status(ReservationStatus.PENDING)
                        .notes("Preparing for midterm algorithms exam")
                        .build();
                reservationRepository.save(sampleReservation);
            }
        }

        log.info("Data initialization check completed successfully.");
    }

    private Role initRole(RoleName name, String desc) {
        return roleRepository.findByName(name).orElseGet(() -> {
            Role r = Role.builder().name(name).description(desc).build();
            return roleRepository.save(r);
        });
    }

    private void initSetting(String key, String val, String desc) {
        if (!settingRepository.existsBySettingKey(key)) {
            settingRepository.save(LibrarySetting.builder().settingKey(key).settingValue(val).description(desc).build());
        }
    }

    private Member initStudent(String username, String email, String pwd, String name, String memberId, String dept, Role memberRole) {
        if (!userRepository.existsByUsername(username)) {
            User user = User.builder()
                    .username(username)
                    .email(email)
                    .password(passwordEncoder.encode(pwd))
                    .fullName(name)
                    .phone("+1 555-010" + (username.endsWith("1") ? "2" : "3"))
                    .status(UserStatus.ACTIVE)
                    .roles(Collections.singleton(memberRole))
                    .build();
            User savedUser = userRepository.save(user);

            Member member = Member.builder()
                    .user(savedUser)
                    .memberId(memberId)
                    .department(dept)
                    .courseDesignation("B.Tech Undergrad")
                    .memberType(MemberType.STUDENT)
                    .maxBooksAllowed(4)
                    .registrationDate(LocalDate.now().minusMonths(2))
                    .expiryDate(LocalDate.now().plusMonths(10))
                    .status(MemberStatus.ACTIVE)
                    .build();
            Member savedMember = memberRepository.save(member);
            log.info("Seeded default Student user: {} / {}", username, pwd);
            return savedMember;
        }
        return memberRepository.findByMemberId(memberId).orElse(null);
    }

    private Category initCategory(String name, String code, String desc) {
        return categoryRepository.findByCode(code).orElseGet(() -> {
            Category c = Category.builder().name(name).code(code).description(desc).build();
            return categoryRepository.save(c);
        });
    }

    private Author initAuthor(String name, String bio, String nat) {
        return authorRepository.findAll().stream()
                .filter(a -> a.getName().equalsIgnoreCase(name))
                .findFirst()
                .orElseGet(() -> {
                    Author a = Author.builder().name(name).biography(bio).nationality(nat).build();
                    return authorRepository.save(a);
                });
    }

    private Publisher initPublisher(String name, String email, String web) {
        return publisherRepository.findByName(name).orElseGet(() -> {
            Publisher p = Publisher.builder().name(name).contactEmail(email).website(web).build();
            return publisherRepository.save(p);
        });
    }

    private Book initBook(String isbn, String title, Category cat, Publisher pub, Set<Author> authors,
                          int year, String lang, String edition, String desc, String cover, String shelf,
                          BigDecimal price, int copyCount) {
        return bookRepository.findByIsbn(isbn).orElseGet(() -> {
            Book book = Book.builder()
                    .isbn(isbn)
                    .title(title)
                    .category(cat)
                    .publisher(pub)
                    .authors(authors)
                    .publicationYear(year)
                    .language(lang)
                    .edition(edition)
                    .description(desc)
                    .coverImage(cover)
                    .shelfLocation(shelf)
                    .price(price)
                    .totalCopies(copyCount)
                    .availableCopies(copyCount)
                    .status(BookStatus.AVAILABLE)
                    .build();
            Book saved = bookRepository.save(book);

            List<BookCopy> copies = new ArrayList<>();
            for (int i = 1; i <= copyCount; i++) {
                copies.add(BookCopy.builder()
                        .book(saved)
                        .accessionNumber("ACC-" + saved.getIsbn().replace("-", "") + "-" + String.format("%03d", i))
                        .shelfLocation(shelf)
                        .purchaseDate(LocalDate.now().minusMonths(6))
                        .price(price)
                        .condition(BookCondition.GOOD)
                        .status(CopyStatus.AVAILABLE)
                        .build());
            }
            bookCopyRepository.saveAll(copies);
            return saved;
        });
    }
}
