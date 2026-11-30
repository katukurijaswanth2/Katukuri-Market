
package com.Ecommerce.EcommerceBackend.service;

import com.Ecommerce.EcommerceBackend.Entity.Product;
import com.Ecommerce.EcommerceBackend.repository.ProductRepository;

import org.springframework.beans.BeanUtils;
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

    private static final long MAX_IMAGE_SIZE = 10 * 1024 * 1024;

    public ProductServiceImpl(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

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

    // Add product
    @Override
    @Transactional
    public Product addProduct(Product product, MultipartFile image)
            throws IOException {

        uploadImage(product, image);

        // New products should always be active
        product.setIsDeleted(false);

        return productRepository.save(product);
    }

    // Get all active products
    @Override
    public List<Product> getAllProducts() {

        return productRepository.findByIsDeletedFalse();
    }

    // Get product by ID
    @Override
    public Product getProductById(Long productId) {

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

    // Update product
    @Override
    @Transactional
    public Product updateProduct(
            Long productId,
            Product product,
            MultipartFile image) throws IOException {

        Product existingProduct = getProductById(productId);

        BeanUtils.copyProperties(
                product,
                existingProduct,
                "productId",
                "imageData",
                "imageName",
                "imageType",
                "imageSize",
                "createdAt",
                "updatedAt",
                "isDeleted"
        );

        if (image != null && !image.isEmpty()) {
            uploadImage(existingProduct, image);
        }

        return productRepository.save(existingProduct);
    }

    // Soft delete - Move product to recycle bin
    @Override
    @Transactional
    public void deleteProduct(Long productId) {

        Product product = getProductById(productId);

        product.setIsDeleted(true);

        productRepository.save(product);
    }

    // Get all deleted products
    @Override
    public List<Product> getDeletedProducts() {

        return productRepository.findByIsDeletedTrue();
    }

    // Restore product from recycle bin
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

    // Permanently delete product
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

    // Get product image
    @Override
    public byte[] getProductImage(Long productId) {

        Product product = getProductById(productId);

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
