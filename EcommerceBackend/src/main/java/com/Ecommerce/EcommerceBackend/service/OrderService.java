package com.Ecommerce.EcommerceBackend.service;

import com.Ecommerce.EcommerceBackend.DTO.Request.PlaceOrderRequest;
import com.Ecommerce.EcommerceBackend.DTO.Response.OrderItemResponse;
import com.Ecommerce.EcommerceBackend.DTO.Response.OrderResponse;
import com.Ecommerce.EcommerceBackend.Entity.Cart;
import com.Ecommerce.EcommerceBackend.Entity.CartItem;
import com.Ecommerce.EcommerceBackend.Entity.Order;
import com.Ecommerce.EcommerceBackend.Entity.OrderItem;
import com.Ecommerce.EcommerceBackend.Entity.OrderStatus;
import com.Ecommerce.EcommerceBackend.Entity.Product;
import com.Ecommerce.EcommerceBackend.Entity.User;
import com.Ecommerce.EcommerceBackend.repository.CartRepository;
import com.Ecommerce.EcommerceBackend.repository.OrderRepository;
import com.Ecommerce.EcommerceBackend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public OrderService(OrderRepository orderRepository,
                        CartRepository cartRepository,
                        UserRepository userRepository,
                        EmailService emailService) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    // ---------- Place order (userId comes from the JWT) ----------

    @Transactional
    public OrderResponse placeOrder(Long userId, PlaceOrderRequest request) {
        if (request == null || request.getShippingAddress() == null
                || request.getShippingAddress().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Shipping address is required");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        Cart cart = cartRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Cart not found for user"));

        if (cart.getItems().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cart is empty");
        }

        Order order = new Order();
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);
        order.setShippingAddress(request.getShippingAddress().trim());

        BigDecimal total = BigDecimal.ZERO;

        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();

            if (Boolean.TRUE.equals(product.getIsDeleted())
                    || !Boolean.TRUE.equals(product.getAvailable())
                    || !Boolean.TRUE.equals(product.getInStock())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Product is not available: " + product.getProductName());
            }

            OrderItem orderItem = new OrderItem();
            orderItem.setProduct(product);
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPriceAtPurchase(product.getPrice());   // price frozen now
            order.addItem(orderItem);

            total = total.add(product.getPrice()
                    .multiply(BigDecimal.valueOf(cartItem.getQuantity())));
        }

        order.setTotalAmount(total);
        Order savedOrder = orderRepository.save(order);

        // Clear the cart (orphanRemoval deletes the rows)
        cart.getItems().clear();
        cartRepository.save(cart);

        OrderResponse response = toResponse(savedOrder);

        // Send the email only after the DB commit succeeds, so the admin never
        // gets an email for an order that was rolled back.
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                emailService.sendNewOrderToAdmin(user, response);
            }
        });

        return response;
    }

    // ---------- Read ----------

    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersByUser(Long userId, Long requesterId, boolean isAdmin) {
        if (!isAdmin && !userId.equals(requesterId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own orders");
        }
        return orderRepository.findByUser_UserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId, Long requesterId, boolean isAdmin) {
        Order order = findOrder(orderId);
        checkOwner(order, requesterId, isAdmin);
        return toResponse(order);
    }

    // ---------- Cancel (owner or admin) ----------

    @Transactional
    public OrderResponse cancelOrder(Long orderId, Long requesterId, boolean isAdmin) {
        Order order = findOrder(orderId);
        checkOwner(order, requesterId, isAdmin);

        if (order.getStatus() != OrderStatus.PENDING
                && order.getStatus() != OrderStatus.CONFIRMED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Order cannot be cancelled once it is " + order.getStatus());
        }

        order.setStatus(OrderStatus.CANCELLED);
        return toResponse(orderRepository.save(order));
    }

    // ---------- Update status (admin only, enforced in the controller) ----------

    @Transactional
    public OrderResponse updateStatus(Long orderId, OrderStatus newStatus) {
        if (newStatus == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status is required");
        }

        Order order = findOrder(orderId);

        if (order.getStatus() == OrderStatus.CANCELLED
                || order.getStatus() == OrderStatus.DELIVERED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Order is already " + order.getStatus().name().toLowerCase()
                            + " and cannot be changed");
        }

        order.setStatus(newStatus);
        return toResponse(orderRepository.save(order));
    }

    // ---------- helpers ----------

    private Order findOrder(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));
    }

    private void checkOwner(Order order, Long requesterId, boolean isAdmin) {
        if (!isAdmin && !order.getUser().getUserId().equals(requesterId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This is not your order");
        }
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