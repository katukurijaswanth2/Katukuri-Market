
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

        // Check image size
        if (image.getSize() > MAX_IMAGE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image size must not exceed 10MB"
            );
        }

        // Check image content type
        String contentType = image.getContentType();

        if (contentType == null ||
                !contentType.toLowerCase(Locale.ROOT).startsWith("image/") ||
                contentType.equalsIgnoreCase("image/svg+xml")) {

            throw new ResponseStatusException(
                    HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "Only image files are allowed"
            );
        }

        // Store image information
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

        return productRepository.save(product);
    }

    // Get all products
    @Override
    public List<Product> getAllProducts() {

        return productRepository.findAll();
    }

    // Get product by ID
    @Override
    public Product getProductById(Long productId) {

        return productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found with ID: " + productId
                ));
    }

    // Update product
    @Override
    @Transactional
    public Product updateProduct(
            Long productId,
            Product product,
            MultipartFile image) throws IOException {

        Product existingProduct = getProductById(productId);

        // Copy updated product information
        BeanUtils.copyProperties(
                product,
                existingProduct,
                "productId",
                "imageData",
                "imageName",
                "imageType",
                "imageSize",
                "createdAt",
                "updatedAt"
        );

        // Update image only when a new image is provided
        if (image != null && !image.isEmpty()) {
            uploadImage(existingProduct, image);
        }

        return productRepository.save(existingProduct);
    }

    // Delete product
    @Override
    @Transactional
    public void deleteProduct(Long productId) {

        Product product = getProductById(productId);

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
