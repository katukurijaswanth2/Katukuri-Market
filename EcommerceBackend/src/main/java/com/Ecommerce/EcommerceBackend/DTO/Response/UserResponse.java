package com.Ecommerce.EcommerceBackend.DTO.Response;

import com.Ecommerce.EcommerceBackend.Entity.Role;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {

    private Long userId;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String profileImageContentType;
    private Boolean emailVerified;
    private Role role;                 // new
    private LocalDateTime createdAt;
}