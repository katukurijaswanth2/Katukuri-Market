package com.Ecommerce.EcommerceBackend.service;

import com.Ecommerce.EcommerceBackend.Entity.Category;
import com.Ecommerce.EcommerceBackend.repository.CategoryRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.List;
import java.util.Set;

@Service
public class CategoryService {

    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png", "image/webp");
    private static final long MAX_IMAGE_BYTES = 2L * 1024 * 1024; // 2 MB

    private final CategoryRepository repo;

    public CategoryService(CategoryRepository repo) {
        this.repo = repo;
    }

    // CREATE
    @Transactional
    public Category create(String name, MultipartFile image) {
        String clean = cleanName(name);
        if (repo.existsByCategoryNameIgnoreCase(clean)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Category already exists");
        }
        Category c = new Category();
        c.setCategoryName(clean);
        if (image != null && !image.isEmpty()) {
            applyImage(c, image);
        }
        return repo.save(c);
    }

    // READ ALL
    @Transactional(readOnly = true)
    public List<Category> getAll() {
        return repo.findAll(Sort.by("categoryId"));
    }

    // READ ONE
    @Transactional(readOnly = true)
    public Category getById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
    }

    // READ IMAGE
    @Transactional(readOnly = true)
    public Category getImage(Long id) {
        Category c = getById(id);
        if (c.getImageData() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Category image not found");
        }
        return c;
    }

    // UPDATE NAME
    @Transactional
    public Category update(Long id, String name) {
        Category c = getById(id);
        String clean = cleanName(name);
        repo.findByCategoryNameIgnoreCase(clean).ifPresent(other -> {
            if (!other.getCategoryId().equals(id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Category already exists");
            }
        });
        c.setCategoryName(clean);
        return repo.save(c);
    }

    // UPDATE IMAGE
    @Transactional
    public Category updateImage(Long id, MultipartFile image) {
        if (image == null || image.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please choose an image to upload");
        }
        Category c = getById(id);
        applyImage(c, image);
        return repo.save(c);
    }

    // DELETE
    @Transactional
    public void delete(Long id) {
        repo.delete(getById(id));
    }

    // ---------- helpers ----------
    private String cleanName(String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category name is required");
        }
        String clean = name.trim();
        if (clean.length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category name must be at most 100 characters");
        }
        return clean;
    }

    private void applyImage(Category c, MultipartFile image) {
        if (image.getContentType() == null || !ALLOWED_TYPES.contains(image.getContentType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only JPEG, PNG and WEBP images are allowed");
        }
        if (image.getSize() >= MAX_IMAGE_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category image must be smaller than 2 MB");
        }
        try {
            c.setImageData(image.getBytes());
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unable to read category image");
        }
        c.setImageName(image.getOriginalFilename());
        c.setImageType(image.getContentType());
        c.setImageSize(image.getSize());
    }
}