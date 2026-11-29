
package com.Ecommerce.EcommerceBackend.controller;

import com.Ecommerce.EcommerceBackend.Entity.Product;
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
    public ResponseEntity<Product> addProduct(
            @ModelAttribute Product product,
            @RequestParam("image") MultipartFile image)
            throws IOException {

        Product savedProduct =
                productService.addProduct(product, image);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(savedProduct);
    }

    // Get all products
    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllProducts());
    }

    // Get product by ID
    @GetMapping("/{productId}")
    public ResponseEntity<Product> getProductById(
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
    public ResponseEntity<Product> updateProduct(
            @PathVariable Long productId,
            @ModelAttribute Product product,
            @RequestParam(value = "image", required = false)
            MultipartFile image) throws IOException {

        Product updatedProduct =
                productService.updateProduct(
                        productId, product, image
                );

        return ResponseEntity.ok(updatedProduct);
    }

    // Delete product
    @DeleteMapping("/{productId}")
    public ResponseEntity<String> deleteProduct(
            @PathVariable Long productId) {

        productService.deleteProduct(productId);

        return ResponseEntity.ok("Product deleted successfully");
    }

    // Get product image
    @GetMapping("/{productId}/image")
    public ResponseEntity<byte[]> getProductImage(
            @PathVariable Long productId) {

        Product product = productService.getProductById(productId);

        byte[] image = productService.getProductImage(productId);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        product.getImageType()
                ))
                .body(image);
    }
}
