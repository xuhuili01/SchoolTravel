package com.campus.guide.config;

import com.campus.guide.util.AdminJwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.Enumeration;
import java.util.List;
import java.util.Locale;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 5)
public class AdminJwtFilter extends OncePerRequestFilter {

    private final AdminJwtUtil adminJwtUtil;

    public AdminJwtFilter(AdminJwtUtil adminJwtUtil) {
        this.adminJwtUtil = adminJwtUtil;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        if (path == null) {
            return true;
        }
        if (!path.startsWith("/api/admin/")) {
            return true;
        }
        return path.startsWith("/api/admin/auth/login");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String authorization = request.getHeader("Authorization");
        String token = extractBearerToken(authorization);

        if (token == null || !adminJwtUtil.validateToken(token)) {
            filterChain.doFilter(request, response);
            return;
        }

        Long adminId;
        try {
            adminId = adminJwtUtil.getAdminIdFromToken(token);
        } catch (Exception e) {
            filterChain.doFilter(request, response);
            return;
        }

        HttpServletRequestWrapper wrapped = new HttpServletRequestWrapper(request) {
            @Override
            public String getHeader(String name) {
                if (name != null && "adminid".equals(name.toLowerCase(Locale.ROOT))) {
                    return String.valueOf(adminId);
                }
                return super.getHeader(name);
            }

            @Override
            public Enumeration<String> getHeaders(String name) {
                if (name != null && "adminid".equals(name.toLowerCase(Locale.ROOT))) {
                    return Collections.enumeration(List.of(String.valueOf(adminId)));
                }
                return super.getHeaders(name);
            }
        };

        filterChain.doFilter(wrapped, response);
    }

    private String extractBearerToken(String authorization) {
        if (authorization == null) return null;
        String trimmed = authorization.trim();
        if (trimmed.length() < 8) return null;
        if (!trimmed.regionMatches(true, 0, "Bearer ", 0, 7)) return null;
        String token = trimmed.substring(7).trim();
        return token.isEmpty() ? null : token;
    }
}
