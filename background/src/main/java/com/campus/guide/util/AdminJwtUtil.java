package com.campus.guide.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class AdminJwtUtil {

    private static final String SUBJECT_PREFIX = "admin:";

    @Value("${jwt.secret}")
    private String secret;

    @Value("${admin.jwt.expiration:${jwt.expiration}}")
    private String expirationRaw;

    private Long expiration;

    @PostConstruct
    private void initExpiration() {
        if (expirationRaw == null || expirationRaw.isBlank()) {
            expiration = 86400000L;
            return;
        }
        try {
            expiration = Long.parseLong(expirationRaw.trim());
        } catch (NumberFormatException e) {
            expiration = 86400000L;
        }
    }

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateToken(Long adminId) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expiration);

        return Jwts.builder()
                .subject(SUBJECT_PREFIX + adminId)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    public boolean validateToken(String token) {
        try {
            Claims claims = getClaimsFromToken(token);
            if (claims.getExpiration().before(new Date())) {
                return false;
            }
            String subject = claims.getSubject();
            return subject != null && subject.startsWith(SUBJECT_PREFIX);
        } catch (Exception e) {
            return false;
        }
    }

    public Long getAdminIdFromToken(String token) {
        Claims claims = getClaimsFromToken(token);
        String subject = claims.getSubject();
        if (subject == null || !subject.startsWith(SUBJECT_PREFIX)) {
            throw new IllegalArgumentException("非法管理员Token");
        }
        String idStr = subject.substring(SUBJECT_PREFIX.length());
        return Long.parseLong(idStr);
    }

    private Claims getClaimsFromToken(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
