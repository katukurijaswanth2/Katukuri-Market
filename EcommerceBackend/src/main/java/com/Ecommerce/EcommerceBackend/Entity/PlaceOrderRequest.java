package com.Ecommerce.EcommerceBackend.Entity;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class PlaceOrderRequest {
    private Long userId;
    private String shippingAddress;
}
