package com.Ecommerce.EcommerceBackend.DTO.Response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {

    private String accessToken;
    private String tokenType;      // always "Bearer"
    private long expiresIn;        // seconds
    private UserResponse user;
}