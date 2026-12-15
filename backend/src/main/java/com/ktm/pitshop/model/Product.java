package com.ktm.pitshop.model;

import jakarta.persistence.*;
import lombok.*;
import java.io.Serializable;
import java.math.BigDecimal;

@Entity
@Table(name = "products")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Product implements Serializable {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String sku;
    private String name;
    private String category;
    private String compatibleBike;
    private BigDecimal price;
    private BigDecimal mrp;
    private Double rating;
    private Integer reviewCount;
    private Integer stockCount;
    private String imageUrl;

    @Column(length = 2000)
    private String description;

    @Version
    private Long version;
}
