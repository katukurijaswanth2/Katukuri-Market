
package com.Ecommerce.EcommerceBackend.service;
import com.Ecommerce.EcommerceBackend.Entity.Product;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface ProductService {

    Product addProduct(Product product, MultipartFile image)
            throws IOException;

    List<Product> getAllProducts();

    Product getProductById(Long productId);

    Product updateProduct(Long productId, Product product,
                          MultipartFile image) throws IOException;

    void deleteProduct(Long productId);

    byte[] getProductImage(Long productId);
}