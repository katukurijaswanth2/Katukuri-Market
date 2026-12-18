package com.Ecommerce.EcommerceBackend.service;

import com.Ecommerce.EcommerceBackend.DTO.Request.CartItemRequest;
import com.Ecommerce.EcommerceBackend.DTO.Response.CartItemResponse;
import com.Ecommerce.EcommerceBackend.DTO.Response.CartResponse;
import com.Ecommerce.EcommerceBackend.Entity.*;
import com.Ecommerce.EcommerceBackend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public CartService(CartRepository cartRepository,
                       CartItemRepository cartItemRepository,
                       UserRepository userRepository,
                       ProductRepository productRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    // Get the user's cart (creates an empty one if none exists yet)
    @Transactional
    public CartResponse getCartByUserId(Long userId) {
        return toResponse(getOrCreateCart(userId));
    }

    // Add product (if already in cart, increase quantity)
    @Transactional
    public CartResponse addToCart(Long userId, CartItemRequest request) {
        if (request.getProductId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product id is required");
        }
        if (request.getQuantity() == null || request.getQuantity() < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantity must be at least 1");
        }

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));

        if (Boolean.TRUE.equals(product.getIsDeleted())
                || !Boolean.TRUE.equals(product.getAvailable())
                || !Boolean.TRUE.equals(product.getInStock())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product is not available");
        }

        Cart cart = getOrCreateCart(userId);   // created only after the product is valid

        CartItem item = cartItemRepository
                .findByCart_CartIdAndProduct_ProductId(cart.getCartId(), product.getProductId())
                .orElse(null);

        if (item != null) {
            item.setQuantity(item.getQuantity() + request.getQuantity());
        } else {
            item = new CartItem();
            item.setProduct(product);
            item.setQuantity(request.getQuantity());
            cart.addItem(item);                // cascade saves it
        }

        cartRepository.save(cart);
        return toResponse(cart);
    }

    // Set an exact quantity (0 or less removes the item)
    @Transactional
    public CartResponse updateQuantity(Long userId, CartItemRequest request) {
        if (request.getProductId() == null || request.getQuantity() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Product id and quantity are required");
        }

        Cart cart = getCartOrThrow(userId);

        CartItem item = cartItemRepository
                .findByCart_CartIdAndProduct_ProductId(cart.getCartId(), request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Item not in cart"));

        if (request.getQuantity() < 1) {
            cart.removeItem(item);             // orphanRemoval deletes the row
        } else {
            item.setQuantity(request.getQuantity());
        }

        cartRepository.save(cart);
        return toResponse(cart);
    }

    // Remove one product from cart
    @Transactional
    public CartResponse removeItem(Long userId, Long productId) {
        Cart cart = getCartOrThrow(userId);

        CartItem item = cartItemRepository
                .findByCart_CartIdAndProduct_ProductId(cart.getCartId(), productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Item not in cart"));

        cart.removeItem(item);
        cartRepository.save(cart);
        return toResponse(cart);
    }

    // Remove everything from the cart
    @Transactional
    public CartResponse clearCart(Long userId) {
        Cart cart = getCartOrThrow(userId);
        cart.getItems().clear();               // orphanRemoval deletes all rows
        cartRepository.save(cart);
        return toResponse(cart);
    }

    // ---------- helpers ----------

    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUser_UserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "User not found"));
            Cart cart = new Cart();
            cart.setUser(user);
            return cartRepository.save(cart);
        });
    }

    private Cart getCartOrThrow(Long userId) {
        return cartRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Cart not found for user"));
    }

    private CartResponse toResponse(Cart cart) {
        List<CartItemResponse> items = cart.getItems().stream()
                .map(ci -> new CartItemResponse(
                        ci.getProduct().getProductId(),
                        ci.getQuantity()))
                .toList();

        return new CartResponse(cart.getCartId(), cart.getUser().getUserId(), items);
    }
}