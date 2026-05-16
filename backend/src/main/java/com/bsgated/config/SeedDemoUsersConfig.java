package com.bsgated.config;

import com.bsgated.model.User;
import com.bsgated.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class SeedDemoUsersConfig {

    private static final Logger log = LoggerFactory.getLogger(SeedDemoUsersConfig.class);

    @Bean
    CommandLineRunner seedDemoUsers(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            // Seed Demo Builder
            seedUser(userRepository, passwordEncoder, "9988776655", "Builder Corp", "builder");
            
            // Seed Demo Admin
            seedUser(userRepository, passwordEncoder, "9000000001", "Admin User", "admin");
            
            // Seed Demo Resident
            seedUser(userRepository, passwordEncoder, "9876543210", "John Resident", "resident");
            
            // Seed Demo Customer
            seedUser(userRepository, passwordEncoder, "9000001111", "Demo Customer", "customer");
        };
    }

    private void seedUser(UserRepository repo, PasswordEncoder encoder, String phone, String name, String role) {
        repo.findByPhone(phone).ifPresentOrElse(
            u -> {},
            () -> {
                User user = new User();
                user.setName(name);
                user.setPhone(phone);
                user.setPassword(encoder.encode("pass123")); // Default demo password
                user.setRole(role);
                user.setApprovalStatus("approved");
                user.setVerificationStatus("approved");
                repo.save(user);
                log.info("Seeded demo {}: {}", role, phone);
            }
        );
    }
}
