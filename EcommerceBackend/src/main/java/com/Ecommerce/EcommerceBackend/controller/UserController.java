package com.Ecommerce.EcommerceBackend.controller;

import com.Ecommerce.EcommerceBackend.DTO.Request.LoginRequest;
// ===== NEW IMPORT =====
import com.Ecommerce.EcommerceBackend.DTO.PendingRegistration;
// ===== END NEW IMPORT =====
import com.Ecommerce.EcommerceBackend.DTO.Response.LoginResponse;
import com.Ecommerce.EcommerceBackend.DTO.Response.UserResponse;
import com.Ecommerce.EcommerceBackend.Entity.User;
import com.Ecommerce.EcommerceBackend.repository.UserRepository;
import com.Ecommerce.EcommerceBackend.service.AuthService;
import com.Ecommerce.EcommerceBackend.service.OtpService;
// ===== NEW IMPORT =====
import com.Ecommerce.EcommerceBackend.service.PendingRegistrationService;
// ===== END NEW IMPORT =====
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
// ===== NEW IMPORT =====
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
// ===== END NEW IMPORT =====
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

// ===== NEW IMPORTS =====
import java.io.IOException;
import java.util.Base64;
import java.util.Locale;
// ===== END NEW IMPORTS =====
import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Validated
@CrossOrigin(origins = "*") // restrict to your frontend domain in production
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final OtpService otpService;
    private final AuthService authService;
    // ===== NEW FIELDS =====
    private final PendingRegistrationService pendingService;
    private final PasswordEncoder passwordEncoder;
    // ===== END NEW FIELDS =====

    // ===== CHANGED: STEP 1, collect details + send OTP (nothing is saved in DB here) =====
    @PostMapping(
            value = "/register",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<String> registerUser(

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

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Email already registered");
        }

        // Validate the image now, so a bad image fails before any OTP is sent
        String imageBase64 = null;
        String imageType = null;
        if (profileImage != null && !profileImage.isEmpty()) {
            imageType = userService.validateProfileImage(profileImage);
            try {
                imageBase64 = Base64.getEncoder()
                        .encodeToString(profileImage.getBytes());
            } catch (IOException e) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Unable to read profile image");
            }
        }

        // Send the OTP first (throws if the email is unreachable or on cooldown)
        otpService.sendOtp(normalizedEmail);

        // Then keep the details in Redis until the OTP is verified
        PendingRegistration pending = PendingRegistration.builder()
                .firstName(firstName.trim())
                .lastName(lastName.trim())
                .email(normalizedEmail)
                .encodedPassword(passwordEncoder.encode(password))
                .phoneNumber(phoneNumber.trim())
                .profileImageBase64(imageBase64)
                .profileImageContentType(imageType)
                .build();

        pendingService.save(normalizedEmail, pending);

        return ResponseEntity.ok("OTP sent to " + normalizedEmail
                + ". Verify it within 5 minutes to complete registration.");
    }
    // ===== END CHANGED =====

    // ===== NEW: STEP 2, verify OTP, then save user in DB =====
    @PostMapping("/verify-otp")
    public ResponseEntity<UserResponse> verifyOtp(
            @RequestParam
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email,

            @RequestParam
            @NotBlank(message = "OTP is required")
            @Pattern(regexp = "^[0-9]{6}$", message = "OTP must be 6 digits")
            String otp) {

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        PendingRegistration pending = pendingService.get(normalizedEmail);
        if (pending == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Registration expired or not found. Please register again");
        }

        // Wrong / expired OTP throws an error, nothing is saved
        otpService.verifyOtp(normalizedEmail, otp);

        // OTP matched: save the user in DB
        UserResponse response = userService.registerVerifiedUser(pending);
        pendingService.delete(normalizedEmail);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // ===== NEW: RESEND OTP =====
    @PostMapping("/resend-otp")
    public ResponseEntity<String> resendOtp(
            @RequestParam
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email format")
            String email) {

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        if (pendingService.get(normalizedEmail) == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Registration expired or not found. Please register again");
        }

        otpService.sendOtp(normalizedEmail);
        return ResponseEntity.ok("OTP re-sent to " + normalizedEmail);
    }
    // ===== END NEW =====

//    CUSTOMER LOGIN
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> loginUser(@Valid @RequestBody LoginRequest request) {
       return ResponseEntity.ok(authService.login(request));}

    // GET ALL CUSTOMERS
    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {

        List<UserResponse> users = userRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();

        return ResponseEntity.ok(users);
    }

    // GET CUSTOMER DETAILS BY ID
    // so a user can read only their own record (admins can read any)
    @PreAuthorize("hasRole('ADMIN') or authentication.token.getClaim('uid') == #userId")
    @GetMapping("/{userId}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long userId){

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        return ResponseEntity.ok(toResponse(user));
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

    // Shared mapper (removes the duplicated code)
    private UserResponse toResponse(User user) {
        UserResponse response = new UserResponse();

        response.setUserId(user.getUserId());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setEmail(user.getEmail());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setProfileImageContentType(user.getProfileImageContentType());
        response.setEmailVerified(user.getEmailVerified());
        response.setRole(user.getRole());
        response.setCreatedAt(user.getCreatedAt());
        return response;
    }
}