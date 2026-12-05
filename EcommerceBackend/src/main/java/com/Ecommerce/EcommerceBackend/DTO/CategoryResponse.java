package com.Ecommerce.EcommerceBackend.DTO;

import lombok.Data;

@Data
public class CategoryResponse {
    private Long categoryId;
    private String categoryName;
    private String imageName;
    private String imageType;
    private Long imageSize;
}