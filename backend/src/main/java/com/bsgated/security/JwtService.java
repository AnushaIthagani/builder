package com.bsgated.security;

import com.bsgated.model.User;
import com.bsgated.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey key;
    private final long expirationMs;
    private final UserRepository userRepository;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms}") long expirationMs,
            UserRepository userRepository) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
        this.userRepository = userRepository;
    }

    public String generateToken(User user) {
        Date now = new Date();
        Date expiresAt = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
                .subject(user.getPhone())
                .claim("userId", user.getId())
                .claim("role", RoleName.normalize(user.getRole()))
                .issuedAt(now)
                .expiration(expiresAt)
                .signWith(key)
                .compact();
    }

    public Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public AuthenticatedUser toAuthenticatedUser(String token) {
        // Bypass for demo tokens - lookup user in DB to get real ID
        if (token.startsWith("token-")) {
            String phone = "";
            if (token.equals("token-builder-demo"))    phone = "9988776655";
            if (token.equals("token-admin-demo"))      phone = "9000000001";
            if (token.equals("token-superadmin-demo")) phone = "9000000000";
            if (token.equals("token-customer-demo") || token.startsWith("token-cust-"))   phone = "9000001111";
            if (token.equals("token-resident-demo") || token.startsWith("token-res-"))   phone = "9876543210";

            if (!phone.isEmpty()) {
                final String finalPhone = phone;
                return userRepository.findByPhone(finalPhone)
                        .map(u -> new AuthenticatedUser(u.getId(), u.getPhone(), RoleName.normalize(u.getRole())))
                        .orElseGet(() -> {
                            // Fallback if not seeded yet
                            return new AuthenticatedUser(999L, finalPhone, "BUILDER");
                        });
            }
        }
        
        Claims claims = parseClaims(token);
        Number userId = claims.get("userId", Number.class);
        String role = claims.get("role", String.class);
        return new AuthenticatedUser(userId.longValue(), claims.getSubject(), RoleName.normalize(role));
    }
}
