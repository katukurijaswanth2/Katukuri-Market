package com.Ecommerce.EcommerceBackend.service;

import com.Ecommerce.EcommerceBackend.DTO.Response.CategoryResponse;
import com.Ecommerce.EcommerceBackend.DTO.Request.ProductRequest;
import com.Ecommerce.EcommerceBackend.Entity.Category;
import com.Ecommerce.EcommerceBackend.Entity.Product;
import com.Ecommerce.EcommerceBackend.repository.CategoryRepository;
import com.Ecommerce.EcommerceBackend.repository.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.List;
import java.util.Locale;

@Service
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    private static final long MAX_IMAGE_SIZE = 10 * 1024 * 1024;

    public ProductServiceImpl(ProductRepository productRepository,
                              CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    // ========== Helpers ==========

    // Validate and upload image
    private void uploadImage(Product product, MultipartFile image)
            throws IOException {

        if (image == null || image.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product image is required"
            );
        }

        if (image.getSize() > MAX_IMAGE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image size must not exceed 10MB"
            );
        }

        String contentType = image.getContentType();

        if (contentType == null ||
                !contentType.toLowerCase(Locale.ROOT).startsWith("image/") ||
                contentType.equalsIgnoreCase("image/svg+xml")) {

            throw new ResponseStatusException(
                    HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "Only image files are allowed"
            );
        }

        product.setImageName(image.getOriginalFilename());
        product.setImageType(contentType);
        product.setImageSize(image.getSize());
        product.setImageData(image.getBytes());
    }

    // Basic request validation
    private void validateRequest(ProductRequest request) {

        if (request.getProductName() == null ||
                request.getProductName().trim().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product name is required"
            );
        }

        if (request.getPrice() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product price is required"
            );
        }
    }

    // Find category or throw 404
    private Category findCategory(Long categoryId) {

        if (categoryId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category ID is required"
            );
        }

        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found with ID: " + categoryId
                ));
    }

    // Find active (not deleted) product entity
    private Product findActiveProduct(Long productId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found with ID: " + productId
                ));

        // Do not allow deleted products through normal product APIs
        if (Boolean.TRUE.equals(product.getIsDeleted())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found with ID: " + productId
            );
        }

        return product;
    }

    // Copy request values into the product entity
    private void applyRequest(Product product, ProductRequest request,
                              Category category) {

        product.setProductName(request.getProductName().trim());
        product.setDescription(request.getDescription());
        product.setShortDescription(request.getShortDescription());
        product.setBrand(request.getBrand());
        product.setCategory(category);
        product.setPrice(request.getPrice());
        product.setInStock(request.getInStock());
        product.setAvailable(request.getAvailable());
        product.setColor(request.getColor());
        product.setSize(request.getSize());
        product.setWarranty(request.getWarranty());
    }

    // Entity -> response (with full category data)
    private CategoryResponse.ProductResponse mapToResponse(Product product) {

        return CategoryResponse.ProductResponse.builder()
                .productId(product.getProductId())
                .productName(product.getProductName())
                .description(product.getDescription())
                .shortDescription(product.getShortDescription())
                .brand(product.getBrand())
                .category(mapToCategoryResponse(product.getCategory()))
                .price(product.getPrice())
                .inStock(product.getInStock())
                .available(product.getAvailable())
                .color(product.getColor())
                .size(product.getSize())
                .warranty(product.getWarranty())
                .averageRating(product.getAverageRating())
                .totalReviews(product.getTotalReviews())
                .imageName(product.getImageName())
                .imageType(product.getImageType())
                .imageSize(product.getImageSize())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }
    private CategoryResponse mapToCategoryResponse(Category category) {

        if (category == null) {
            return null;
        }

        return CategoryResponse.builder()
                .categoryId(category.getCategoryId())
                .categoryName(category.getCategoryName())
                .imageName(category.getImageName())
                .imageType(category.getImageType())
                .imageSize(category.getImageSize())
                .build();
    }
    // ========== Add product ==========
    @Override
    @Transactional
    public CategoryResponse.ProductResponse addProduct(ProductRequest request, MultipartFile image)
            throws IOException {

        validateRequest(request);
        Category category = findCategory(request.getCategoryId());

        Product product = new Product();
        applyRequest(product, request, category);
        uploadImage(product, image);

        // New products should always be active
        product.setIsDeleted(false);

        return mapToResponse(productRepository.save(product));
    }

    // ========== Get all active products ==========
    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse.ProductResponse> getAllProducts() {

        return productRepository.findByIsDeletedFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ========== Get product by ID ==========
    @Override
    @Transactional(readOnly = true)
    public CategoryResponse.ProductResponse getProductById(Long productId) {

        return mapToResponse(findActiveProduct(productId));
    }

    // ========== Update product ==========
    @Override
    @Transactional
    public CategoryResponse.ProductResponse updateProduct(
            Long productId,
            ProductRequest request,
            MultipartFile image) throws IOException {

        Product existingProduct = findActiveProduct(productId);

        validateRequest(request);

        // If categoryId is sent, change the category; otherwise keep the current one
        Category category = (request.getCategoryId() != null)
                ? findCategory(request.getCategoryId())
                : existingProduct.getCategory();

        applyRequest(existingProduct, request, category);

        if (image != null && !image.isEmpty()) {
            uploadImage(existingProduct, image);
        }

        return mapToResponse(productRepository.save(existingProduct));
    }

    // ========== Soft delete - Move product to recycle bin ==========
    @Override
    @Transactional
    public void deleteProduct(Long productId) {

        Product product = findActiveProduct(productId);

        product.setIsDeleted(true);

        productRepository.save(product);
    }

    // ========== Get all deleted products ==========
    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponse.ProductResponse> getDeletedProducts() {

        return productRepository.findByIsDeletedTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ========== Restore product from recycle bin ==========
    @Override
    @Transactional
    public void restoreProduct(Long productId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found with ID: " + productId
                ));

        if (!Boolean.TRUE.equals(product.getIsDeleted())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product is not in the recycle bin"
            );
        }

        product.setIsDeleted(false);

        productRepository.save(product);
    }

    // ========== Permanently delete product ==========
    @Override
    @Transactional
    public void permanentlyDeleteProduct(Long productId) {

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found with ID: " + productId
                ));

        if (!Boolean.TRUE.equals(product.getIsDeleted())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only deleted products can be permanently deleted"
            );
        }

        productRepository.delete(product);
    }

    // ========== Get product image ==========
    @Override
    @Transactional(readOnly = true)
    public byte[] getProductImage(Long productId) {

        Product product = findActiveProduct(productId);

        if (product.getImageData() == null ||
                product.getImageData().length == 0) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Image not found for product ID: " + productId
            );
        }

        return product.getImageData();
    }
}