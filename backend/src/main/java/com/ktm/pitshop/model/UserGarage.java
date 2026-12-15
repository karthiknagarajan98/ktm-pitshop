package com.ktm.pitshop.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user_garage")
@Data @NoArgsConstructor @AllArgsConstructor
public class UserGarage {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String userEmail;
    private String bikeModel;
}
