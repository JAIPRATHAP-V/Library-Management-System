package com.smartlibrary.service;

import com.smartlibrary.dto.book.PublisherDto;
import com.smartlibrary.entity.Publisher;
import com.smartlibrary.exception.ConflictException;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.PublisherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PublisherService {

    private final PublisherRepository publisherRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<PublisherDto> getAllPublishers() {
        return publisherRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<PublisherDto> searchPublishers(String name, Pageable pageable) {
        if (name != null && !name.isBlank()) {
            return publisherRepository.findByNameContainingIgnoreCase(name, pageable).map(this::mapToDto);
        }
        return publisherRepository.findAll(pageable).map(this::mapToDto);
    }

    @Transactional(readOnly = true)
    public PublisherDto getPublisherById(Long id) {
        return publisherRepository.findById(id)
                .map(this::mapToDto)
                .orElseThrow(() -> new ResourceNotFoundException("Publisher not found with id: " + id));
    }

    @Transactional
    public PublisherDto createPublisher(PublisherDto dto) {
        if (publisherRepository.existsByName(dto.getName())) {
            throw new ConflictException("Publisher with name '" + dto.getName() + "' already exists");
        }

        Publisher publisher = Publisher.builder()
                .name(dto.getName().trim())
                .address(dto.getAddress())
                .contactEmail(dto.getContactEmail())
                .phone(dto.getPhone())
                .website(dto.getWebsite())
                .build();

        Publisher saved = publisherRepository.save(publisher);
        auditLogService.log("CREATE_PUBLISHER", "Publisher", saved.getId().toString(), "Created publisher: " + saved.getName());
        return mapToDto(saved);
    }

    @Transactional
    public PublisherDto updatePublisher(Long id, PublisherDto dto) {
        Publisher publisher = publisherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Publisher not found with id: " + id));

        if (!publisher.getName().equalsIgnoreCase(dto.getName()) && publisherRepository.existsByName(dto.getName())) {
            throw new ConflictException("Publisher with name '" + dto.getName() + "' already exists");
        }

        publisher.setName(dto.getName().trim());
        publisher.setAddress(dto.getAddress());
        publisher.setContactEmail(dto.getContactEmail());
        publisher.setPhone(dto.getPhone());
        publisher.setWebsite(dto.getWebsite());

        Publisher updated = publisherRepository.save(publisher);
        auditLogService.log("UPDATE_PUBLISHER", "Publisher", updated.getId().toString(), "Updated publisher: " + updated.getName());
        return mapToDto(updated);
    }

    @Transactional
    public void deletePublisher(Long id) {
        Publisher publisher = publisherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Publisher not found with id: " + id));
        publisherRepository.delete(publisher);
        auditLogService.log("DELETE_PUBLISHER", "Publisher", id.toString(), "Deleted publisher: " + publisher.getName());
    }

    public PublisherDto mapToDto(Publisher p) {
        return PublisherDto.builder()
                .id(p.getId())
                .name(p.getName())
                .address(p.getAddress())
                .contactEmail(p.getContactEmail())
                .phone(p.getPhone())
                .website(p.getWebsite())
                .build();
    }
}
