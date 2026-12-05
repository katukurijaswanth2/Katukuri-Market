package com.Ecommerce.EcommerceBackend.controller;

import com.Ecommerce.EcommerceBackend.Entity.Category;
import com.Ecommerce.EcommerceBackend.service.CategoryService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "*")
public class CategoryController {

    private final CategoryService service;

    public CategoryController(CategoryService service) {
        this.service = service;
    }

    // CREATE  (name + optional image)
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Category> create(
            @RequestParam("categoryName") String categoryName,
            @RequestPart(value = "image", required = false) MultipartFile image) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(categoryName, image));
    }

    // READ ALL  (id, name, image details; image bytes are hidden by @JsonIgnore)
    @GetMapping
    public List<Category> getAll() {
        return service.getAll();
    }

    // READ ONE
    @GetMapping("/{id}")
    public Category getById(@PathVariable Long id) {
        return service.getById(id);
    }

    // READ IMAGE  -> <img src="http://localhost:8080/api/categories/1/image" />
    @GetMapping("/{id}/image")
    public ResponseEntity<byte[]> getImage(@PathVariable Long id) {
        Category c = service.getImage(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(c.getImageType()))
                .body(c.getImageData());
    }

    // UPDATE NAME
    @PutMapping("/{id}")
    public Category update(@PathVariable Long id, @RequestParam("categoryName") String categoryName) {
        return service.update(id, categoryName);
    }

    // UPDATE IMAGE
    @PutMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Category updateImage(@PathVariable Long id, @RequestPart("image") MultipartFile image) {
        return service.updateImage(id, image);
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
