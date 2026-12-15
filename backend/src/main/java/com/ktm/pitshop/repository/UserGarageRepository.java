package com.ktm.pitshop.repository;

import com.ktm.pitshop.model.UserGarage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserGarageRepository extends JpaRepository<UserGarage, Long> {
    Optional<UserGarage> findByUserEmail(String userEmail);
}
