package com.smartlibrary.service;

import com.smartlibrary.dto.book.CategoryDto;
import com.smartlibrary.entity.Category;
import com.smartlibrary.exception.ConflictException;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<CategoryDto> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<CategoryDto> searchCategories(String name, Pageable pageable) {
        if (name != null && !name.isBlank()) {
            return categoryRepository.findByNameContainingIgnoreCase(name, pageable).map(this::mapToDto);
        }
        return categoryRepository.findAll(pageable).map(this::mapToDto);
    }

    @Transactional(readOnly = true)
    public CategoryDto getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .map(this::mapToDto)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
    }

    @Transactional
    public CategoryDto createCategory(CategoryDto dto) {
        if (categoryRepository.existsByName(dto.getName())) {
            throw new ConflictException("Category with name '" + dto.getName() + "' already exists");
        }
        if (categoryRepository.existsByCode(dto.getCode())) {
            throw new ConflictException("Category with code '" + dto.getCode() + "' already exists");
        }

        Category category = Category.builder()
                .name(dto.getName().trim())
                .code(dto.getCode().trim().toUpperCase())
                .description(dto.getDescription())
                .build();

        Category saved = categoryRepository.save(category);
        auditLogService.log("CREATE_CATEGORY", "Category", saved.getId().toString(), "Created category: " + saved.getName());
        return mapToDto(saved);
    }

    @Transactional
    public CategoryDto updateCategory(Long id, CategoryDto dto) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));

        if (!category.getName().equalsIgnoreCase(dto.getName()) && categoryRepository.existsByName(dto.getName())) {
            throw new ConflictException("Category with name '" + dto.getName() + "' already exists");
        }
        if (!category.getCode().equalsIgnoreCase(dto.getCode()) && categoryRepository.existsByCode(dto.getCode())) {
            throw new ConflictException("Category with code '" + dto.getCode() + "' already exists");
        }

        category.setName(dto.getName().trim());
        category.setCode(dto.getCode().trim().toUpperCase());
        category.setDescription(dto.getDescription());

        Category updated = categoryRepository.save(category);
        auditLogService.log("UPDATE_CATEGORY", "Category", updated.getId().toString(), "Updated category: " + updated.getName());
        return mapToDto(updated);
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
        categoryRepository.delete(category);
        auditLogService.log("DELETE_CATEGORY", "Category", id.toString(), "Deleted category: " + category.getName());
    }

    public CategoryDto mapToDto(Category c) {
        return CategoryDto.builder()
                .id(c.getId())
                .name(c.getName())
                .code(c.getCode())
                .description(c.getDescription())
                .build();
    }
}
