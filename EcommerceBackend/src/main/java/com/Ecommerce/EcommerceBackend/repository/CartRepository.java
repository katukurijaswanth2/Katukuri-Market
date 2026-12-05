package com.Ecommerce.EcommerceBackend.repository;


import com.Ecommerce.EcommerceBackend.Entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {
    Optional<Cart> findByUser_UserId(Long userId);
}
