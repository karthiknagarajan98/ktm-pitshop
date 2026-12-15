package com.ktm.pitshop.controller;

import com.ktm.pitshop.model.*;
import com.ktm.pitshop.repository.*;
import com.ktm.pitshop.service.CatalogAndOrderService;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class StoreController {

    private final CatalogAndOrderService service;
    private final ProductRepository productRepo;
    private final AppUserRepository userRepo;
    private final OrderRepository orderRepo;
    private final ChatEnquiryRepository enquiryRepo;

    @PostConstruct
    public void ensureAdminSeededInDb() {
        if (userRepo.findByEmailIgnoreCase("admin@ktmpitshop.in").isEmpty()) {
            userRepo.save(AppUser.builder()
                    .fullName("KTM Pitshop Admin")
                    .mobile("9999999999")
                    .email("admin@ktmpitshop.in")
                    .password("admin123")
                    .build());
        }
    }

    @GetMapping("/products")
    public List<Product> getProducts(
            @RequestParam(required = false) String bike,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q) {
        return service.getProducts(bike, category).stream()
                .filter(p -> q == null || q.isBlank()
                        || p.getName().toLowerCase().contains(q.toLowerCase())
                        || p.getCategory().toLowerCase().contains(q.toLowerCase())
                        || p.getCompatibleBike().toLowerCase().contains(q.toLowerCase()))
                .toList();
    }

    private String toTitleCase(String input) {
        if (input == null || input.isBlank()) return "";
        return Arrays.stream(input.trim().split("\\s+"))
                .map(w -> w.substring(0, 1).toUpperCase() + w.substring(1).toLowerCase())
                .collect(Collectors.joining(" "));
    }

    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@RequestBody AppUser req) {
        if (userRepo.findByEmailIgnoreCase(req.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "An account with this email already exists. Please Sign In."));
        }
        AppUser saved = userRepo.save(AppUser.builder()
                .fullName(toTitleCase(req.getFullName()))
                .mobile(req.getMobile().trim())
                .email(req.getEmail().trim().toLowerCase())
                .password(req.getPassword())
                .build());
        return ResponseEntity.ok(Map.of("message", "Account created successfully! Please sign in.", "email", saved.getEmail()));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "");

        Optional<AppUser> existing = userRepo.findByEmailIgnoreCase(email);
        if (existing.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("error", "No user account found with this email. Please Create Account first."));
        }
        AppUser u = existing.get();
        if (!u.getPassword().equals(password)) {
            return ResponseEntity.status(401).body(Map.of("error", "Wrong email or password. Please check your credentials and try again."));
        }

        String token = Base64.getEncoder().encodeToString((u.getEmail() + ":KTM_SESSION").getBytes());
        return ResponseEntity.ok(Map.of(
                "token", token,
                "email", u.getEmail(),
                "name", u.getFullName(),
                "mobile", u.getMobile()
        ));
    }

    @PostMapping("/auth/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String mobile = body.getOrDefault("mobile", "").trim();
        String newPassword = body.getOrDefault("newPassword", "");

        Optional<AppUser> existing = userRepo.findByEmailIgnoreCase(email);
        if (existing.isEmpty() || !existing.get().getMobile().equals(mobile)) {
            return ResponseEntity.status(404).body(Map.of("error", "User not present with this email and mobile number."));
        }
        if (newPassword.length() < 4) {
            return ResponseEntity.badRequest().body(Map.of("error", "Please enter a new password (minimum 4 characters)."));
        }
        AppUser u = existing.get();
        u.setPassword(newPassword);
        userRepo.save(u);
        return ResponseEntity.ok(Map.of("message", "Password updated successfully! Please sign in with your new password."));
    }

    @PostMapping("/admin/login")
    public ResponseEntity<?> adminLogin(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "");
        Optional<AppUser> adminOpt = userRepo.findByEmailIgnoreCase(email);
        if (adminOpt.isPresent() && "admin@ktmpitshop.in".equals(email) && adminOpt.get().getPassword().equals(password)) {
            return ResponseEntity.ok(Map.of(
                    "token", "KTM_ADMIN_SESSION_TOKEN",
                    "email", email,
                    "name", adminOpt.get().getFullName(),
                    "role", "ADMIN"
            ));
        }
        return ResponseEntity.status(401).body(Map.of("error", "Invalid Admin Email or Password."));
    }

    @PostMapping("/admin/change-password")
    public ResponseEntity<?> adminChangePassword(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String newPassword = body.getOrDefault("newPassword", "");

        Optional<AppUser> adminOpt = userRepo.findByEmailIgnoreCase(email);
        if (adminOpt.isEmpty() || !"admin@ktmpitshop.in".equals(email)) {
            return ResponseEntity.status(404).body(Map.of("error", "Admin account not found in database."));
        }
        if (newPassword.length() < 4) {
            return ResponseEntity.badRequest().body(Map.of("error", "Please enter a new password (minimum 4 characters)."));
        }
        AppUser admin = adminOpt.get();
        admin.setPassword(newPassword);
        userRepo.save(admin);
        return ResponseEntity.ok(Map.of("message", "Admin password updated in database! Please sign in with your new password."));
    }

    @GetMapping("/admin/orders")
    public ResponseEntity<?> getAllOrdersForAdmin(@RequestHeader(value = "X-Admin-Token", required = false) String token) {
        if (!"KTM_ADMIN_SESSION_TOKEN".equals(token)) {
            return ResponseEntity.status(403).body(Map.of("error", "Unauthorized Admin Access"));
        }
        List<Order> allOrders = orderRepo.findAll();
        Collections.reverse(allOrders);
        List<ChatEnquiry> allEnquiries = enquiryRepo.findAll();
        Collections.reverse(allEnquiries);
        return ResponseEntity.ok(Map.of(
                "orders", allOrders,
                "users", userRepo.findAll().stream().filter(u -> !"admin@ktmpitshop.in".equalsIgnoreCase(u.getEmail())).toList(),
                "enquiries", allEnquiries
        ));
    }

    
    @GetMapping("/user/profile")
    public ResponseEntity<?> getUserProfile(@RequestParam String email) {
        String cleanEmail = email.trim().toLowerCase();
        Optional<AppUser> userOpt = userRepo.findByEmailIgnoreCase(cleanEmail);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("error", "User profile not found."));
        }
        AppUser u = userOpt.get();
        List<Order> userOrders = orderRepo.findAll().stream()
                .filter(o -> cleanEmail.equalsIgnoreCase(o.getUserEmail()))
                .toList();
        return ResponseEntity.ok(Map.of(
                "name", u.getFullName(),
                "email", u.getEmail(),
                "mobile", u.getMobile(),
                "orders", userOrders
        ));
    }

    @PostMapping("/garage")
    public UserGarage saveGarage(@RequestBody Map<String, String> body) {
        return service.saveUserBike(body.getOrDefault("email", "guest@ktm.in"), body.get("bikeModel"));
    }

    @PostMapping("/orders/checkout")
    public ResponseEntity<?> checkout(
            @RequestHeader(value = "Idempotency-Key", required = false) String key,
            @RequestBody Order order) {
        try {
            return ResponseEntity.ok(service.checkoutOrder(key, order));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/ai/advisor")
    public Map<String, String> aiAdvisor(@RequestBody Map<String, String> body) {
        String userName = toTitleCase(body.getOrDefault("userName", "Rider"));
        String mobile = body.getOrDefault("mobile", "N/A").trim();
        String bike = body.getOrDefault("bikeModel", "ALL");
        String rawQuery = body.getOrDefault("question", "").trim();
        String q = rawQuery.toLowerCase();

        if (q.matches("^(hi|hello|hey|hii|helo|good morning|good evening)[!.?]*$")) {
            String greet = "Hi " + userName + "! Welcome to KTM Pitshop. Which KTM bike do you ride and which part are you looking for today?";
            enquiryRepo.save(ChatEnquiry.builder().userName(userName).mobile(mobile).bikeModel(bike.isBlank() || "ALL".equals(bike) ? "All KTM Models" : "KTM " + bike).question(rawQuery).reply(greet).build());
            return Map.of("reply", greet);
        }

        List<String> keywords = Arrays.stream(q.replaceAll("[^a-z0-9 ]", "").split("\\s+"))
                .filter(w -> w.length() > 2 && !List.of("for", "the", "and", "need", "want", "show", "give", "best", "ktm", "bike", "part", "parts", "please", "can", "you").contains(w))
                .toList();

        List<Product> matches = productRepo.findAll().stream()
                .filter(p -> bike.isBlank() || bike.equals("ALL") || p.getCompatibleBike().equalsIgnoreCase(bike))
                .filter(p -> keywords.isEmpty() || keywords.stream().anyMatch(kw ->
                        p.getName().toLowerCase().contains(kw) || p.getCategory().toLowerCase().contains(kw)))
                .limit(4)
                .toList();

        if (matches.isEmpty()) {
            String noMatchReply = "Sorry " + userName + ", I couldn't find an exact match for \"" + rawQuery + "\". Try searching by part type like Exhaust, Brakes, Suspension, Crash Guard, Sprocket, or Service Kit.";
            enquiryRepo.save(ChatEnquiry.builder()
                    .userName(userName)
                    .mobile(mobile)
                    .bikeModel(bike.isBlank() || "ALL".equals(bike) ? "All KTM Models" : "KTM " + bike)
                    .question(rawQuery)
                    .reply(noMatchReply)
                    .build());
            return Map.of("reply", noMatchReply);
        }

        String list = matches.stream()
                .map(p -> "• " + p.getName() + " (" + p.getCompatibleBike() + ") — ₹" + p.getPrice() + " [" + p.getStockCount() + " in stock]")
                .collect(Collectors.joining("\n"));

        String finalReply = "Hi " + userName + ", here are the exact matching parts for your query:\n" + list;
        enquiryRepo.save(ChatEnquiry.builder()
                .userName(userName)
                .mobile(mobile)
                .bikeModel(bike.isBlank() || "ALL".equals(bike) ? "All KTM Models" : "KTM " + bike)
                .question(rawQuery)
                .reply(finalReply)
                .build());
        return Map.of("reply", finalReply);
    }
}
