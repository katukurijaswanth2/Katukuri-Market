package com.Ecommerce.EcommerceBackend.service;

import com.Ecommerce.EcommerceBackend.DTO.Request.PlaceOrderRequest;
import com.Ecommerce.EcommerceBackend.DTO.Response.OrderItemResponse;
import com.Ecommerce.EcommerceBackend.DTO.Response.OrderResponse;
import com.Ecommerce.EcommerceBackend.Entity.*;
import com.Ecommerce.EcommerceBackend.repository.CartRepository;
import com.Ecommerce.EcommerceBackend.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;

    public OrderService(OrderRepository orderRepository, CartRepository cartRepository) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
    }

    // Convert the user's cart into an order, then clear the cart
    @Transactional
    public OrderResponse placeOrder(PlaceOrderRequest request) {
        if (request.getShippingAddress() == null || request.getShippingAddress().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Shipping address is required");
        }

        Cart cart = cartRepository.findByUser_UserId(request.getUserId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Cart not found for user"));

        if (cart.getItems().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cart is empty");
        }

        Order order = new Order();
        order.setUser(cart.getUser());
        order.setShippingAddress(request.getShippingAddress());
        order.setStatus(OrderStatus.PENDING);

        BigDecimal total = BigDecimal.ZERO;

        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();

            if (Boolean.TRUE.equals(product.getIsDeleted())
                    || !Boolean.TRUE.equals(product.getAvailable())
                    || !Boolean.TRUE.equals(product.getInStock())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Product not available: " + product.getProductName());
            }

            OrderItem orderItem = new OrderItem();
            orderItem.setProduct(product);
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPriceAtPurchase(product.getPrice());   // price snapshot
            order.addItem(orderItem);

            total = total.add(product.getPrice()
                    .multiply(BigDecimal.valueOf(cartItem.getQuantity())));
        }

        order.setTotalAmount(total);
        Order saved = orderRepository.save(order);

        // Empty the cart after a successful order
        cart.getItems().clear();
        cartRepository.save(cart);

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersByUser(Long userId) {
        return orderRepository.findByUser_UserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId) {
        return toResponse(getOrderOrThrow(orderId));
    }

    // User cancels own order (only before it is shipped)
    @Transactional
    public OrderResponse cancelOrder(Long orderId) {
        Order order = getOrderOrThrow(orderId);

        if (order.getStatus() != OrderStatus.PENDING
                && order.getStatus() != OrderStatus.CONFIRMED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Order cannot be cancelled once it is " + order.getStatus());
        }

        order.setStatus(OrderStatus.CANCELLED);
        return toResponse(orderRepository.save(order));
    }

    // Admin updates the status
    @Transactional
    public OrderResponse updateStatus(Long orderId, OrderStatus newStatus) {
        if (newStatus == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status is required");
        }

        Order order = getOrderOrThrow(orderId);

        if (order.getStatus() == OrderStatus.CANCELLED
                || order.getStatus() == OrderStatus.DELIVERED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Order is already " + order.getStatus());
        }

        order.setStatus(newStatus);
        return toResponse(orderRepository.save(order));
    }

    // ---------- helpers ----------

    private Order getOrderOrThrow(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));
    }

    private OrderResponse toResponse(Order order) {
        List<OrderItemResponse> items = order.getItems().stream()
                .map(oi -> new OrderItemResponse(
                        oi.getProduct().getProductId(),
                        oi.getProduct().getProductName(),
                        oi.getQuantity(),
                        oi.getPriceAtPurchase(),
                        oi.getPriceAtPurchase()
                                .multiply(BigDecimal.valueOf(oi.getQuantity()))))
                .toList();

        return new OrderResponse(
                order.getOrderId(),
                order.getUser().getUserId(),
                order.getStatus(),
                order.getTotalAmount(),
                order.getShippingAddress(),
                order.getCreatedAt(),
                items);
    }
}