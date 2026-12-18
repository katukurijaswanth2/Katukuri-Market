package com.Ecommerce.EcommerceBackend.controller;

import com.Ecommerce.EcommerceBackend.DTO.Request.CartItemRequest;
import com.Ecommerce.EcommerceBackend.DTO.Response.CartResponse;
import com.Ecommerce.EcommerceBackend.service.CartService;
import com.Ecommerce.EcommerceBackend.service.CurrentUser;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "*")
public class CartController {

    private final CartService cartService;
    private final CurrentUser currentUser;

    public CartController(CartService cartService, CurrentUser currentUser) {
        this.cartService = cartService;
        this.currentUser = currentUser;
    }

    // Get my cart
    @GetMapping
    public ResponseEntity<CartResponse> getCart(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(cartService.getCartByUserId(currentUser.id(jwt)));
    }

    // Add product to my cart
    @PostMapping("/add")
    public ResponseEntity<CartResponse> addToCart(@AuthenticationPrincipal Jwt jwt,
                                                  @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(cartService.addToCart(currentUser.id(jwt), request));
    }

    // Set quantity of a product in my cart
    @PutMapping("/update")
    public ResponseEntity<CartResponse> updateQuantity(@AuthenticationPrincipal Jwt jwt,
                                                       @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(cartService.updateQuantity(currentUser.id(jwt), request));
    }

    // Remove one product from my cart
    @DeleteMapping("/items/{productId}")
    public ResponseEntity<CartResponse> removeItem(@AuthenticationPrincipal Jwt jwt,
                                                   @PathVariable Long productId) {
        return ResponseEntity.ok(cartService.removeItem(currentUser.id(jwt), productId));
    }

    // Clear my whole cart
    @DeleteMapping("/clear")
    public ResponseEntity<CartResponse> clearCart(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(cartService.clearCart(currentUser.id(jwt)));
    }
}