# KTM Pitshop (`ktmpitshop.in`) — Full-Stack Motorcycle PowerParts E-Commerce Platform

An Amazon-inspired, production-grade KTM PowerParts & performance upgrades e-commerce platform built with **Java 21, Spring Boot 3.4, MySQL 8, Redis 7, React 18, Tailwind CSS, Docker, and GitHub Actions**.

## Key Engineering Highlights
- **64-SKU KTM Fitment Catalog & Garage Verification:** Dynamic filtering across 8 KTM models (*Duke 200/250/390, RC 200/390, 250/390 Adventure, 890 Duke R*) and 10 part categories with live search autocomplete.
- **High-Throughput Redis Caching:** Caches catalog and bike-filter queries in Redis to minimize MySQL read latency.
- **Idempotent Checkout & Payment Gateway:** Enforces `Idempotency-Key` headers during order placement to prevent duplicate charges across Credit/Debit Cards, UPI QR, and Cash on Delivery.
- **Customer & Admin Portals (MySQL-Backed):** Full user registration, sign-in verification, database-verified password reset, rider profile & order history, month-wise sales & profit analytics, and persistent ChatBot lead capture.
- **Containerized & Automated CI/CD:** Multi-stage Dockerfiles, `docker-compose.yml`, and GitHub Actions workflow verifying Maven, Vite, and Docker builds on every push.

## Quick Start (Docker Compose)
```bash
docker compose up --build -d
```
- **Storefront:** `http://localhost:5173`
- **Backend API:** `http://localhost:8080/api/products`
- **Admin Demo Login:** `admin@ktmpitshop.in` / `admin123`
