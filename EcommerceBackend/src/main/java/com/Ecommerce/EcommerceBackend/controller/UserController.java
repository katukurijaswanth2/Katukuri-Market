
package com.Ecommerce.EcommerceBackend.controller;

import com.Ecommerce.EcommerceBackend.DTO.LoginRequest;
import com.Ecommerce.EcommerceBackend.DTO.RegisterRequest;
import com.Ecommerce.EcommerceBackend.DTO.UserResponse;
import com.Ecommerce.EcommerceBackend.Entity.User;
import com.Ecommerce.EcommerceBackend.repository.UserRepository;
import com.Ecommerce.EcommerceBackend.service.UserService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Validated
@CrossOrigin(origins = "*")
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;

    // CUSTOMER REGISTRATION
    @PostMapping(
            value = "/register",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<UserResponse> registerUser(

            @RequestParam
            @NotBlank(message = "First name is required")
            @Size(max = 50)
            String firstName,

            @RequestParam
            @NotBlank(message = "Last name is required")
            @Size(max = 50)
            String lastName,

            @RequestParam
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,

            @RequestParam
            @NotBlank(message = "Password is required")
            @Size(min = 8, max = 100,
                    message = "Password must be 8 to 100 characters")
            String password,

            @RequestParam
            @NotBlank(message = "Phone number is required")
            @Pattern(regexp = "^[0-9]{10}$",
                    message = "Phone number must be exactly 10 digits")
            String phoneNumber,

            @RequestPart(value = "profileImage", required = false)
            MultipartFile profileImage
    ) {

        RegisterRequest request = new RegisterRequest();

        request.setFirstName(firstName);
        request.setLastName(lastName);
        request.setEmail(email);
        request.setPassword(password);
        request.setPhoneNumber(phoneNumber);

        UserResponse response =
                userService.registerUser(request, profileImage);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // CUSTOMER LOGIN
    @PostMapping("/login")
    public ResponseEntity<UserResponse> loginUser(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(userService.loginUser(request));
    }

    // GET ALL CUSTOMERS
    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {

        List<UserResponse> users = userRepository.findAll()
                .stream()
                .map(user -> {

                    UserResponse response = new UserResponse();

                    response.setUserId(user.getUserId());
                    response.setFirstName(user.getFirstName());
                    response.setLastName(user.getLastName());
                    response.setEmail(user.getEmail());
                    response.setPhoneNumber(user.getPhoneNumber());
                    response.setProfileImageContentType(
                            user.getProfileImageContentType());
                    response.setEmailVerified(user.getEmailVerified());
                    response.setCreatedAt(user.getCreatedAt());

                    return response;
                })
                .toList();

        return ResponseEntity.ok(users);
    }

    // GET CUSTOMER DETAILS BY ID
    @GetMapping("/{userId}")
    public ResponseEntity<UserResponse> getUserById(
            @PathVariable Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        UserResponse response = new UserResponse();

        response.setUserId(user.getUserId());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setEmail(user.getEmail());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setProfileImageContentType(
                user.getProfileImageContentType());
        response.setEmailVerified(user.getEmailVerified());
        response.setCreatedAt(user.getCreatedAt());

        return ResponseEntity.ok(response);
    }

    // GET CUSTOMER PROFILE IMAGE
    @GetMapping("/{userId}/profile-image")
    public ResponseEntity<byte[]> getProfileImage(
            @PathVariable Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        if (user.getProfileImage() == null ||
                user.getProfileImage().length == 0) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Profile image not found");
        }

        MediaType mediaType = MediaType.parseMediaType(
                user.getProfileImageContentType());

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"profile-image\"")
                .body(user.getProfileImage());
    }
}
