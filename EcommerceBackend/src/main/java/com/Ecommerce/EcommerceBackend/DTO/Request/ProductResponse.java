package com.Ecommerce.EcommerceBackend.DTO.Request;

import com.Ecommerce.EcommerceBackend.DTO.Response.CategoryResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponse {
    private Long productId;
    private String productName;
    private String description;
    private String shortDescription;
    private String brand;
    private CategoryResponse category;
    private BigDecimal price;
    private Boolean inStock;
    private Boolean available;
    private String color;
    private String size;
    private String warranty;
    private Double averageRating;
    private Integer totalReviews;
    private String imageName;
    private String imageType;
    private Long imageSize;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}