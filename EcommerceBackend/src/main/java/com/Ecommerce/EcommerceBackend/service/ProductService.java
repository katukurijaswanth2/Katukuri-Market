package com.Ecommerce.EcommerceBackend.service;

import com.Ecommerce.EcommerceBackend.DTO.Request.ProductRequest;
import com.Ecommerce.EcommerceBackend.DTO.Response.CategoryResponse;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface ProductService {

    CategoryResponse.ProductResponse addProduct(ProductRequest request, MultipartFile image)
            throws IOException;

    // Get active products
    List<CategoryResponse.ProductResponse> getAllProducts();

    // Get product by ID
    CategoryResponse.ProductResponse getProductById(Long productId);

    // Update product
    CategoryResponse.ProductResponse updateProduct(Long productId, ProductRequest request,
                                                   MultipartFile image) throws IOException;

    // Soft delete
    void deleteProduct(Long productId);

    // Get products in recycle bin
    List<CategoryResponse.ProductResponse> getDeletedProducts();

    // Restore product
    void restoreProduct(Long productId);

    // Permanently delete product
    void permanentlyDeleteProduct(Long productId);

    // Get product image
    byte[] getProductImage(Long productId);
}