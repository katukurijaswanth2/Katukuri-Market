package com.Ecommerce.EcommerceBackend.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PendingRegistration {
    private String firstName;
    private String lastName;
    private String email;
    private String encodedPassword;        // already BCrypt-hashed
    private String phoneNumber;
    private String profileImageBase64;     // null if no image
    private String profileImageContentType;
}