package com.Ecommerce.EcommerceBackend.service;

import com.Ecommerce.EcommerceBackend.DTO.*;
import com.Ecommerce.EcommerceBackend.DTO.Request.LoginRequest;
import com.Ecommerce.EcommerceBackend.DTO.Request.RegisterRequest;
import com.Ecommerce.EcommerceBackend.DTO.Response.UserResponse;
import org.springframework.web.multipart.MultipartFile;

public interface UserService {

    UserResponse registerUser(RegisterRequest request, MultipartFile profileImage);

    UserResponse loginUser(LoginRequest request);

    // ===== NEW CODE START =====
    String validateProfileImage(MultipartFile image);

    UserResponse registerVerifiedUser(PendingRegistration pending);
    // ===== NEW CODE END =====
}