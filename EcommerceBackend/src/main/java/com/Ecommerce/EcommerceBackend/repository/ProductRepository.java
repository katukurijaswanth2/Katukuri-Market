

package com.Ecommerce.EcommerceBackend.repository;
import com.Ecommerce.EcommerceBackend.Entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    // Get all active products
    List<Product> findByIsDeletedFalse();
    // Get all deleted products
    List<Product> findByIsDeletedTrue();


}
