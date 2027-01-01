package com.smartlibrary.service;

import com.smartlibrary.dto.book.AuthorDto;
import com.smartlibrary.entity.Author;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.AuthorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthorService {

    private final AuthorRepository authorRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<AuthorDto> getAllAuthors() {
        return authorRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<AuthorDto> searchAuthors(String name, Pageable pageable) {
        if (name != null && !name.isBlank()) {
            return authorRepository.findByNameContainingIgnoreCase(name, pageable).map(this::mapToDto);
        }
        return authorRepository.findAll(pageable).map(this::mapToDto);
    }

    @Transactional(readOnly = true)
    public AuthorDto getAuthorById(Long id) {
        return authorRepository.findById(id)
                .map(this::mapToDto)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with id: " + id));
    }

    @Transactional
    public AuthorDto createAuthor(AuthorDto dto) {
        Author author = Author.builder()
                .name(dto.getName().trim())
                .biography(dto.getBiography())
                .email(dto.getEmail())
                .nationality(dto.getNationality())
                .build();

        Author saved = authorRepository.save(author);
        auditLogService.log("CREATE_AUTHOR", "Author", saved.getId().toString(), "Created author: " + saved.getName());
        return mapToDto(saved);
    }

    @Transactional
    public AuthorDto updateAuthor(Long id, AuthorDto dto) {
        Author author = authorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with id: " + id));

        author.setName(dto.getName().trim());
        author.setBiography(dto.getBiography());
        author.setEmail(dto.getEmail());
        author.setNationality(dto.getNationality());

        Author updated = authorRepository.save(author);
        auditLogService.log("UPDATE_AUTHOR", "Author", updated.getId().toString(), "Updated author: " + updated.getName());
        return mapToDto(updated);
    }

    @Transactional
    public void deleteAuthor(Long id) {
        Author author = authorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with id: " + id));
        authorRepository.delete(author);
        auditLogService.log("DELETE_AUTHOR", "Author", id.toString(), "Deleted author: " + author.getName());
    }

    public AuthorDto mapToDto(Author a) {
        return AuthorDto.builder()
                .id(a.getId())
                .name(a.getName())
                .biography(a.getBiography())
                .email(a.getEmail())
                .nationality(a.getNationality())
                .build();
    }
}
