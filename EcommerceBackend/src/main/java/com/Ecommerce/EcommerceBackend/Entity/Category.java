package com.Ecommerce.EcommerceBackend.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "categories")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long categoryId;

    // Category name (unique so the same category isn't created twice)
    @Column(nullable = false, unique = true, length = 100)
    private String categoryName;

    // Single category image (same approach as Product)
    private String imageName;

    private String imageType;

    private Long imageSize;

    @JsonIgnore
    @Column(columnDefinition = "BYTEA")
    private byte[] imageData;
}