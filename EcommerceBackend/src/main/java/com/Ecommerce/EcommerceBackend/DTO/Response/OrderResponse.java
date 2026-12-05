package com.Ecommerce.EcommerceBackend.DTO.Response;

import com.Ecommerce.EcommerceBackend.Entity.OrderItemResponse;
import com.Ecommerce.EcommerceBackend.Entity.OrderStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class OrderResponse {
    private Long orderId;
    private Long userId;
    private OrderStatus status;
    private BigDecimal totalAmount;
    private String shippingAddress;
    private LocalDateTime createdAt;
    private List<OrderItemResponse> orderItems;
}