package com.ktm.pitshop.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "orders")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String idempotencyKey;

    private String orderNumber;
    private String userEmail;
    private String shippingAddress;
    private String paymentMethod;
    private String paymentStatus;
    private String transactionId;
    private BigDecimal totalAmount;
    private String orderStatus;
    private LocalDateTime createdAt;

    @OneToMany(cascade = CascadeType.ALL)
    @JoinColumn(name = "order_id")
    private List<OrderItem> items;

    private String orderMonth;
    private String orderDate;

    @PrePersist
    public void onCreateOrder() {
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        this.orderMonth = now.format(java.time.format.DateTimeFormatter.ofPattern("MMM yyyy"));
        this.orderDate = now.format(java.time.format.DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a"));
    }
}
