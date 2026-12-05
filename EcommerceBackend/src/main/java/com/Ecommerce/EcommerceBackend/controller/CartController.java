package com.Ecommerce.EcommerceBackend.controller;
import com.Ecommerce.EcommerceBackend.DTO.Request.CartItemRequest;
import com.Ecommerce.EcommerceBackend.DTO.Response.CartResponse;
import com.Ecommerce.EcommerceBackend.service.CartService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "*")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // Get all cart items of a user
    @GetMapping("/{userId}")
    public ResponseEntity<CartResponse> getCart(@PathVariable Long userId) {
        return ResponseEntity.ok(cartService.getCartByUserId(userId));
    }

    // Add product to cart
    @PostMapping("/add")
    public ResponseEntity<CartResponse> addToCart(@RequestBody CartItemRequest request) {
        return ResponseEntity.ok(cartService.addToCart(request));
    }

    // Update quantity of a product in cart
    @PutMapping("/update")
    public ResponseEntity<CartResponse> updateQuantity(@RequestBody CartItemRequest request) {
        return ResponseEntity.ok(cartService.updateQuantity(request));
    }

    // Remove one product from cart
    @DeleteMapping("/{userId}/items/{productId}")
    public ResponseEntity<CartResponse> removeItem(@PathVariable Long userId,
                                                   @PathVariable Long productId) {
        return ResponseEntity.ok(cartService.removeItem(userId, productId));
    }

    // Clear whole cart
    @DeleteMapping("/{userId}/clear")
    public ResponseEntity<CartResponse> clearCart(@PathVariable Long userId) {
        return ResponseEntity.ok(cartService.clearCart(userId));
    }
}