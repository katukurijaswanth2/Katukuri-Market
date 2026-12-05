package com.Ecommerce.EcommerceBackend.DTO.Response;


import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CartItemResponse {
    private Long productId;
    private Integer quantity;
}
