package com.Ecommerce.EcommerceBackend.service;

import com.Ecommerce.EcommerceBackend.DTO.PendingRegistration;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@RequiredArgsConstructor
public class PendingRegistrationService {

    private static final Duration TTL = Duration.ofMinutes(10);
    private static final String KEY = "pending:registration:";

    private final StringRedisTemplate redis;
    private final ObjectMapper objectMapper;

    public void save(String email, PendingRegistration pending) {
        try {
            redis.opsForValue().set(KEY + email,
                    objectMapper.writeValueAsString(pending), TTL);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not store registration", e);
        }
    }

    public PendingRegistration get(String email) {
        String json = redis.opsForValue().get(KEY + email);
        if (json == null) return null;
        try {
            return objectMapper.readValue(json, PendingRegistration.class);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not read registration", e);
        }
    }

    public void delete(String email) {
        redis.delete(KEY + email);
    }
}