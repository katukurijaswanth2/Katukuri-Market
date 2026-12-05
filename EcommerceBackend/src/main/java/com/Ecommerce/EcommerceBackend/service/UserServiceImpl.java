package com.Ecommerce.EcommerceBackend.service;

import com.Ecommerce.EcommerceBackend.DTO.*;
import com.Ecommerce.EcommerceBackend.DTO.Request.LoginRequest;
import com.Ecommerce.EcommerceBackend.DTO.Request.RegisterRequest;
import com.Ecommerce.EcommerceBackend.DTO.Response.UserResponse;
import com.Ecommerce.EcommerceBackend.Entity.User;
import com.Ecommerce.EcommerceBackend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
// ===== NEW IMPORT =====
import java.util.Base64;
// ===== END NEW IMPORT =====
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private static final long MAX_IMAGE_SIZE = 2L * 1024 * 1024; // 2 MB

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // (Old direct-registration method. The controller no longer uses it,
    //  the new flow uses registerVerifiedUser below. Kept so nothing is lost.)
    @Override
    @Transactional
    public UserResponse registerUser(
            RegisterRequest request,
            MultipartFile profileImage) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered"
            );
        }

        String phone = request.getPhoneNumber() == null
                ? null
                : request.getPhoneNumber().trim();

        // ===== REMOVED: phone duplicate check (family members can share a phone number) =====
        // if (phone != null && !phone.isBlank()
        //         && userRepository.existsByPhoneNumber(phone)) {
        //     throw new ResponseStatusException(
        //             HttpStatus.CONFLICT,
        //             "Phone number already registered"
        //     );
        // }
        // ===== END REMOVED =====

        User user = User.builder()
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .email(email)
                .password(passwordEncoder.encode(request.getPassword()))
                .phoneNumber(phone)
                .emailVerified(true)
                .build();

        // Validate and save profile picture in PostgreSQL BYTEA
        if (profileImage != null && !profileImage.isEmpty()) {

            try {
                byte[] bytes = profileImage.getBytes();

                String detectedType = validateImage(profileImage, bytes);

                user.setProfileImage(bytes);
                user.setProfileImageContentType(detectedType);

            } catch (IOException e) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Unable to read profile image"
                );
            }
        }

        try {
            User savedUser = userRepository.save(user);
            return mapToResponse(savedUser);

        } catch (DataIntegrityViolationException e) {
            // ===== CHANGED: only email can be a duplicate now =====
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered"
            );
            // ===== END CHANGED =====
        }
    }

    // ===== NEW CODE START =====

    // Used at step 1 so a bad image is rejected before any OTP is sent
    @Override
    public String validateProfileImage(MultipartFile image) {
        try {
            return validateImage(image, image.getBytes());
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Unable to read profile image");
        }
    }

    // Called only AFTER the OTP matched. This is where the user is saved in the DB.
    @Override
    @Transactional
    public UserResponse registerVerifiedUser(PendingRegistration pending) {

        if (userRepository.existsByEmail(pending.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already registered");
        }

        User user = User.builder()
                .firstName(pending.getFirstName())
                .lastName(pending.getLastName())
                .email(pending.getEmail())
                .password(pending.getEncodedPassword())   // already BCrypt-hashed
                .phoneNumber(pending.getPhoneNumber())
                .emailVerified(true)
                .build();

        if (pending.getProfileImageBase64() != null) {
            user.setProfileImage(
                    Base64.getDecoder().decode(pending.getProfileImageBase64()));
            user.setProfileImageContentType(pending.getProfileImageContentType());
        }

        try {
            return mapToResponse(userRepository.save(user));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already registered");
        }
    }

    // ===== NEW CODE END =====

    @Override
    @Transactional(readOnly = true)
    public UserResponse loginUser(LoginRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "Invalid email or password"
                        )
                );

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password"
            );
        }

        return mapToResponse(user);
    }

    // Checks size and the REAL file signature (not just the header the client sends)
    private String validateImage(MultipartFile image, byte[] bytes) {

        if (image.getSize() > MAX_IMAGE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Profile image must be smaller than 2 MB"
            );
        }

        String detectedType = detectImageType(bytes);

        if (detectedType == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only JPEG, PNG and WEBP images are allowed"
            );
        }

        return detectedType;
    }

    private String detectImageType(byte[] b) {

        // JPEG: FF D8 FF
        if (b.length >= 3
                && (b[0] & 0xFF) == 0xFF
                && (b[1] & 0xFF) == 0xD8
                && (b[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }

        // PNG: 89 50 4E 47
        if (b.length >= 4
                && (b[0] & 0xFF) == 0x89
                && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') {
            return "image/png";
        }

        // WEBP: "RIFF" .... "WEBP"
        if (b.length >= 12
                && new String(b, 0, 4, StandardCharsets.US_ASCII).equals("RIFF")
                && new String(b, 8, 4, StandardCharsets.US_ASCII).equals("WEBP")) {
            return "image/webp";
        }

        return null;
    }

    private UserResponse mapToResponse(User user) {

        return UserResponse.builder()
                .userId(user.getUserId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .profileImageContentType(user.getProfileImageContentType())
                .emailVerified(user.getEmailVerified())   // Boolean wrapper -> getEmailVerified()
                .createdAt(user.getCreatedAt())
                .build();
    }
}