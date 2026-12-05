package com.Ecommerce.EcommerceBackend.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "products")
@Data
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long productId;

    // Basic product information
    @Column(nullable = false, length = 200)
    private String productName;

    @Column(length = 3000)
    private String description;

    @Column(length = 1000)
    private String shortDescription;

    private String brand;

    // Category (many products belong to one category)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Category category;

    // Pricing information
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    // Inventory information
    private Boolean inStock = true;

    private Boolean available = true;

    // Soft delete
    @Column(nullable = false)
    private Boolean isDeleted = false;

    // Product specifications
    private String color;

    private String size;

    private String warranty;

    // Product ratings
    private Double averageRating = 0.0;

    private Integer totalReviews = 0;

    // Single product image
    private String imageName;

    private String imageType;

    private Long imageSize;

    @JsonIgnore
    @Column(columnDefinition = "BYTEA")
    private byte[] imageData;

    // Timestamps
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt = LocalDateTime.now();

    @PrePersist
    public void onCreate() {
        this.isDeleted = false;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void updateTimestamp() {
        this.updatedAt = LocalDateTime.now();
    }
}