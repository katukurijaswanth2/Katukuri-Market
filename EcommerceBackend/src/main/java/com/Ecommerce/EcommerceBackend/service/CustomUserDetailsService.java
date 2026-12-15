package com.Ecommerce.EcommerceBackend.service;

import com.Ecommerce.EcommerceBackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Locale;

/**
 * Tells Spring Security how to load a user at login time.
 * "username" in Spring Security terms = the email in this project.
 */
@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {

        com.Ecommerce.EcommerceBackend.Entity.User user = userRepository
                .findByEmail(email.trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        // Spring Security's own User class (fully qualified because our entity is also called User)
        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPassword())                 // BCrypt hash
                .roles(user.getRole().name())                 // becomes ROLE_USER / ROLE_ADMIN
                .disabled(!Boolean.TRUE.equals(user.getEmailVerified()))
                .build();
    }
}