package com.ktm.pitshop.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Entity
@Table(name = "chatbot_enquiries")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatEnquiry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userName;
    private String mobile;
    private String bikeModel;

    @Column(length = 1000)
    private String question;

    @Column(length = 2000)
    private String reply;

    private String createdAt;

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a"));
    }
}
