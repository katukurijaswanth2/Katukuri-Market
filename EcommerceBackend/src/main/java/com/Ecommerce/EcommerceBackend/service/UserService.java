package com.Ecommerce.EcommerceBackend.service;


import com.Ecommerce.EcommerceBackend.DTO.LoginRequest;
import com.Ecommerce.EcommerceBackend.DTO.RegisterRequest;
import com.Ecommerce.EcommerceBackend.DTO.UserResponse;
import org.springframework.web.multipart.MultipartFile;

public interface UserService {

    UserResponse registerUser(
            RegisterRequest request,
            MultipartFile profileImage
    );

    UserResponse loginUser(LoginRequest request);
}
