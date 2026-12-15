package com.ktm.pitshop.repository;

import com.ktm.pitshop.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {}
