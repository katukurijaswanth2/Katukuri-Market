

package com.Ecommerce.EcommerceBackend.repository;
import com.Ecommerce.EcommerceBackend.Entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

}
