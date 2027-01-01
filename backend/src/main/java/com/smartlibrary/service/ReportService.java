package com.smartlibrary.service;

import com.smartlibrary.entity.Book;
import com.smartlibrary.entity.BookCopy;
import com.smartlibrary.entity.BookIssue;
import com.smartlibrary.entity.Fine;
import com.smartlibrary.enums.IssueStatus;
import com.smartlibrary.repository.BookCopyRepository;
import com.smartlibrary.repository.BookIssueRepository;
import com.smartlibrary.repository.BookRepository;
import com.smartlibrary.repository.FineRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final BookIssueRepository issueRepository;
    private final FineRepository fineRepository;

    @Transactional(readOnly = true)
    public ByteArrayInputStream generateInventoryCsv() {
        List<BookCopy> copies = bookCopyRepository.findAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(out, true, StandardCharsets.UTF_8)) {
            writer.println("Accession Number,Book Title,ISBN,Category,Condition,Status,Shelf Location,Price");
            for (BookCopy c : copies) {
                writer.printf("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"%n",
                        c.getAccessionNumber(),
                        c.getBook().getTitle().replace("\"", "\"\""),
                        c.getBook().getIsbn(),
                        c.getBook().getCategory() != null ? c.getBook().getCategory().getName() : "",
                        c.getCondition(),
                        c.getStatus(),
                        c.getShelfLocation() != null ? c.getShelfLocation() : "",
                        c.getPrice()
                );
            }
        }
        return new ByteArrayInputStream(out.toByteArray());
    }

    @Transactional(readOnly = true)
    public ByteArrayInputStream generateCirculationCsv() {
        List<BookIssue> issues = issueRepository.findAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(out, true, StandardCharsets.UTF_8)) {
            writer.println("Issue Number,Accession Number,Book Title,Member ID,Member Name,Issue Date,Due Date,Status");
            DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
            for (BookIssue i : issues) {
                writer.printf("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"%n",
                        i.getIssueNumber(),
                        i.getBookCopy().getAccessionNumber(),
                        i.getBookCopy().getBook().getTitle().replace("\"", "\"\""),
                        i.getMember().getMemberId(),
                        i.getMember().getUser().getFullName().replace("\"", "\"\""),
                        i.getIssueDate().format(dtf),
                        i.getDueDate().format(dtf),
                        i.getStatus()
                );
            }
        }
        return new ByteArrayInputStream(out.toByteArray());
    }

    @Transactional(readOnly = true)
    public ByteArrayInputStream generateOverdueCsv() {
        List<BookIssue> overdue = issueRepository.findOverdueIssues(LocalDateTime.now());
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(out, true, StandardCharsets.UTF_8)) {
            writer.println("Issue Number,Accession Number,Book Title,Member ID,Member Name,Member Email,Due Date");
            DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
            for (BookIssue i : overdue) {
                writer.printf("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"%n",
                        i.getIssueNumber(),
                        i.getBookCopy().getAccessionNumber(),
                        i.getBookCopy().getBook().getTitle().replace("\"", "\"\""),
                        i.getMember().getMemberId(),
                        i.getMember().getUser().getFullName().replace("\"", "\"\""),
                        i.getMember().getUser().getEmail(),
                        i.getDueDate().format(dtf)
                );
            }
        }
        return new ByteArrayInputStream(out.toByteArray());
    }

    @Transactional(readOnly = true)
    public ByteArrayInputStream generateFinesCsv() {
        List<Fine> fines = fineRepository.findAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(out, true, StandardCharsets.UTF_8)) {
            writer.println("Fine Number,Member ID,Member Name,Type,Amount,Paid Amount,Balance,Status");
            for (Fine f : fines) {
                writer.printf("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"%n",
                        f.getFineNumber(),
                        f.getMember().getMemberId(),
                        f.getMember().getUser().getFullName().replace("\"", "\"\""),
                        f.getFineType(),
                        f.getAmount(),
                        f.getPaidAmount(),
                        f.getBalanceAmount(),
                        f.getStatus()
                );
            }
        }
        return new ByteArrayInputStream(out.toByteArray());
    }
}
