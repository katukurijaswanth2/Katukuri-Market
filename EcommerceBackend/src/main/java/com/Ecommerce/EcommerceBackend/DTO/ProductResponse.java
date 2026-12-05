package com.Ecommerce.EcommerceBackend.DTO;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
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