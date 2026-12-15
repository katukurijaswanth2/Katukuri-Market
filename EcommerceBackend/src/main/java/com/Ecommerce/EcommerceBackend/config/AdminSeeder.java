package com.Ecommerce.EcommerceBackend.config;

import com.Ecommerce.EcommerceBackend.Entity.Role;
import com.Ecommerce.EcommerceBackend.Entity.User;
import com.Ecommerce.EcommerceBackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Locale;

@Slf4j
@Component
@RequiredArgsConstructor
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${admin.email}")
    private String adminEmail;

    @Value("${admin.password}")
    private String adminPassword;

    @Value("${admin.first-name}")
    private String firstName;

    @Value("${admin.last-name}")
    private String lastName;

    @Override
    public void run(String... args) {

        // Login lower-cases the email, so we must store it lower-cased too
        String email = adminEmail.trim().toLowerCase(Locale.ROOT);

        User existing = userRepository.findByEmail(email).orElse(null);

        if (existing != null) {
            // Already registered: make sure it is an ADMIN and can log in.
            // The password is NOT touched.
            boolean changed = false;
            if (existing.getRole() != Role.ADMIN) {
                existing.setRole(Role.ADMIN);
                changed = true;
            }
            if (!Boolean.TRUE.equals(existing.getEmailVerified())) {
                existing.setEmailVerified(true);
                changed = true;
            }
            if (changed) {
                userRepository.save(existing);
                log.info("Existing user {} promoted to ADMIN", email);
            }
            return;
        }

        User admin = User.builder()
                .firstName(firstName)
                .lastName(lastName)
                .email(email)
                .password(passwordEncoder.encode(adminPassword))  // BCrypt hash
                .emailVerified(true)                              // skips the OTP check at login
                .role(Role.ADMIN)
                .build();

        userRepository.save(admin);
        log.info("Default admin {} created", email);
    }
}