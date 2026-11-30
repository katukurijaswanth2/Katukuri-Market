
package com.Ecommerce.EcommerceBackend.service;

import com.Ecommerce.EcommerceBackend.Entity.Product;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface ProductService {

    Product addProduct(Product product, MultipartFile image)
            throws IOException;

    // Get active products
    List<Product> getAllProducts();

    // Get product by ID
    Product getProductById(Long productId);

    // Update product
    Product updateProduct(Long productId, Product product,
                          MultipartFile image) throws IOException;

    // Soft delete
    void deleteProduct(Long productId);

    // Get products in recycle bin
    List<Product> getDeletedProducts();

    // Restore product
    void restoreProduct(Long productId);

    // Permanently delete product
    void permanentlyDeleteProduct(Long productId);

    // Get product image
    byte[] getProductImage(Long productId);
}
