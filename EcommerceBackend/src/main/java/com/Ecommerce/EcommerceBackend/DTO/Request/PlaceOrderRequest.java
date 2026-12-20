package com.Ecommerce.EcommerceBackend.DTO.Request;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class PlaceOrderRequest {
    private String shippingAddress;
}