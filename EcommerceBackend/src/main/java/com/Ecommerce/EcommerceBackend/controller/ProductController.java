package com.Ecommerce.EcommerceBackend.controller;

import com.Ecommerce.EcommerceBackend.DTO.Request.ProductRequest;
import com.Ecommerce.EcommerceBackend.DTO.Response.CategoryResponse;
import com.Ecommerce.EcommerceBackend.service.ProductService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // Add product
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CategoryResponse.ProductResponse> addProduct(
            @ModelAttribute ProductRequest request,
            @RequestParam("image") MultipartFile image)
            throws IOException {

        CategoryResponse.ProductResponse savedProduct =
                productService.addProduct(request, image);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(savedProduct);
    }

    // Get all active products
    @GetMapping
    public ResponseEntity<List<CategoryResponse.ProductResponse>> getAllProducts() {

        return ResponseEntity.ok(
                productService.getAllProducts()
        );
    }

    // Get product by ID
    @GetMapping("/{productId}")
    public ResponseEntity<CategoryResponse.ProductResponse> getProductById(
            @PathVariable Long productId) {

        return ResponseEntity.ok(
                productService.getProductById(productId)
        );
    }

    // Update product
    @PutMapping(
            value = "/{productId}",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<CategoryResponse.ProductResponse> updateProduct(
            @PathVariable Long productId,
            @ModelAttribute ProductRequest request,
            @RequestParam(value = "image", required = false)
            MultipartFile image) throws IOException {

        CategoryResponse.ProductResponse updatedProduct =
                productService.updateProduct(
                        productId, request, image
                );

        return ResponseEntity.ok(updatedProduct);
    }

    // Soft delete - Move product to Recycle Bin
    @DeleteMapping("/{productId}")
    public ResponseEntity<String> deleteProduct(
            @PathVariable Long productId) {

        productService.deleteProduct(productId);

        return ResponseEntity.ok(
                "Product moved to Recycle Bin successfully"
        );
    }

    // Get all deleted products (Recycle Bin)
    @GetMapping("/recycle-bin")
    public ResponseEntity<List<CategoryResponse.ProductResponse>> getDeletedProducts() {

        return ResponseEntity.ok(
                productService.getDeletedProducts()
        );
    }

    // Restore product from Recycle Bin
    @PutMapping("/restore/{productId}")
    public ResponseEntity<String> restoreProduct(
            @PathVariable Long productId) {

        productService.restoreProduct(productId);

        return ResponseEntity.ok(
                "Product restored successfully"
        );
    }

    // Permanently delete product from database
    @DeleteMapping("/permanent-delete/{productId}")
    public ResponseEntity<String> permanentlyDeleteProduct(
            @PathVariable Long productId) {

        productService.permanentlyDeleteProduct(productId);

        return ResponseEntity.ok(
                "Product permanently deleted from database"
        );
    }

    // Get product image
    @GetMapping("/{productId}/image")
    public ResponseEntity<byte[]> getProductImage(
            @PathVariable Long productId) {

        CategoryResponse.ProductResponse product =
                productService.getProductById(productId);

        byte[] image =
                productService.getProductImage(productId);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        product.getImageType()
                ))
                .body(image);
    }
}