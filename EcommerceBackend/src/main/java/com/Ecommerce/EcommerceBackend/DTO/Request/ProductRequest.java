package com.Ecommerce.EcommerceBackend.DTO.Request;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProductRequest {
    private String productName;
    private String description;
    private String shortDescription;
    private String brand;
    private Long categoryId;
    private BigDecimal price;
    private Boolean inStock = true;
    private Boolean available = true;
    private String color;
    private String size;
    private String warranty;
}