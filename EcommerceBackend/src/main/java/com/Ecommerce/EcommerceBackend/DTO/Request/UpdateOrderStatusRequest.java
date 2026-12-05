package com.Ecommerce.EcommerceBackend.DTO.Request;

import com.Ecommerce.EcommerceBackend.Entity.OrderStatus;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class UpdateOrderStatusRequest {
    private OrderStatus status;
}