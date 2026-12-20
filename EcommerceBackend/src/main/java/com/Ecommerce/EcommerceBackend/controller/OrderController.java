package com.Ecommerce.EcommerceBackend.controller;

import com.Ecommerce.EcommerceBackend.DTO.Request.PlaceOrderRequest;
import com.Ecommerce.EcommerceBackend.DTO.Request.UpdateOrderStatusRequest;
import com.Ecommerce.EcommerceBackend.DTO.Response.OrderResponse;
import com.Ecommerce.EcommerceBackend.service.CurrentUser;
import com.Ecommerce.EcommerceBackend.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderService orderService;
    private final CurrentUser currentUser;

    public OrderController(OrderService orderService, CurrentUser currentUser) {
        this.orderService = orderService;
        this.currentUser = currentUser;
    }

    // Place order from the logged-in user's cart
    @PostMapping("/place")
    public ResponseEntity<OrderResponse> placeOrder(@RequestBody PlaceOrderRequest request,
                                                    @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.placeOrder(currentUser.id(jwt), request));
    }

    // All orders in the shop (admin)
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    // The logged-in user's own orders
    @GetMapping("/my")
    public ResponseEntity<List<OrderResponse>> getMyOrders(@AuthenticationPrincipal Jwt jwt) {
        Long id = currentUser.id(jwt);
        return ResponseEntity.ok(orderService.getOrdersByUser(id, id, false));
    }

    // Orders of one user (that user, or an admin)
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<OrderResponse>> getUserOrders(@PathVariable Long userId,
                                                             @AuthenticationPrincipal Jwt jwt,
                                                             Authentication auth) {
        return ResponseEntity.ok(
                orderService.getOrdersByUser(userId, currentUser.id(jwt), isAdmin(auth)));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrder(@PathVariable Long orderId,
                                                  @AuthenticationPrincipal Jwt jwt,
                                                  Authentication auth) {
        return ResponseEntity.ok(
                orderService.getOrderById(orderId, currentUser.id(jwt), isAdmin(auth)));
    }

    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<OrderResponse> cancelOrder(@PathVariable Long orderId,
                                                     @AuthenticationPrincipal Jwt jwt,
                                                     Authentication auth) {
        return ResponseEntity.ok(
                orderService.cancelOrder(orderId, currentUser.id(jwt), isAdmin(auth)));
    }

    // Admin only
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{orderId}/status")
    public ResponseEntity<OrderResponse> updateStatus(@PathVariable Long orderId,
                                                      @RequestBody UpdateOrderStatusRequest request) {
        return ResponseEntity.ok(orderService.updateStatus(orderId, request.getStatus()));
    }

    private boolean isAdmin(Authentication auth) {
        return auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}