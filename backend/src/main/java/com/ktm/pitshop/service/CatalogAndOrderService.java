package com.ktm.pitshop.service;

import com.ktm.pitshop.model.*;
import com.ktm.pitshop.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CatalogAndOrderService {

    private final ProductRepository productRepo;
    private final OrderRepository orderRepo;
    private final UserGarageRepository garageRepo;

    @Cacheable(value = "products", key = "(#bike ?: 'ALL') + '-' + (#category ?: 'ALL')")
    public List<Product> getProducts(String bike, String category) {
        return productRepo.findAll().stream()
                .filter(p -> bike == null || bike.equals("ALL") || p.getCompatibleBike().equalsIgnoreCase(bike))
                .filter(p -> category == null || category.equals("ALL") || p.getCategory().equalsIgnoreCase(category))
                .toList();
    }

    public UserGarage saveUserBike(String email, String bikeModel) {
        UserGarage garage = garageRepo.findByUserEmail(email).orElse(new UserGarage());
        garage.setUserEmail(email);
        garage.setBikeModel(bikeModel);
        return garageRepo.save(garage);
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public Order checkoutOrder(String idempotencyKey, Order orderRequest) {
        if (idempotencyKey != null) {
            Optional<Order> existing = orderRepo.findByIdempotencyKey(idempotencyKey);
            if (existing.isPresent()) return existing.get();
        }

        for (OrderItem item : orderRequest.getItems()) {
            Product product = productRepo.findById(item.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));
            if (product.getStockCount() < item.getQuantity()) {
                throw new IllegalStateException("Insufficient stock for " + product.getName());
            }
            product.setStockCount(product.getStockCount() - item.getQuantity());
            productRepo.save(product);
        }

        orderRequest.setIdempotencyKey(idempotencyKey);
        orderRequest.setOrderNumber("KTM-" + (100000 + new Random().nextInt(900000)));
        orderRequest.setTransactionId("TXN" + System.currentTimeMillis());
        orderRequest.setPaymentStatus("COD".equals(orderRequest.getPaymentMethod()) ? "PENDING_COD" : "PAID");
        orderRequest.setOrderStatus("CONFIRMED");
        orderRequest.setCreatedAt(LocalDateTime.now());
        return orderRepo.save(orderRequest);
    }
}
