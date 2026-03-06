package com.campus.guide.config;

import com.campus.guide.util.JwtUtil;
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

/**
 * 兼容旧版以 userId 请求头传参的接口，同时支持使用 JWT：
 * - 客户端传 Authorization: Bearer <token>
 * - 服务器从 token 解析 userId，并在后续链路中“注入”为 userId 请求头
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class JwtUserIdHeaderFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    public JwtUserIdHeaderFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String authorization = request.getHeader("Authorization");
        String token = extractBearerToken(authorization);

        if (token == null || !jwtUtil.validateToken(token)) {
            filterChain.doFilter(request, response);
            return;
        }

        Long userId;
        try {
            userId = jwtUtil.getUserIdFromToken(token);
        } catch (Exception e) {
            filterChain.doFilter(request, response);
            return;
        }

        HttpServletRequestWrapper wrapped = new HttpServletRequestWrapper(request) {
            @Override
            public String getHeader(String name) {
                if (name != null && "userid".equals(name.toLowerCase(Locale.ROOT))) {
                    return String.valueOf(userId);
                }
                return super.getHeader(name);
            }

            @Override
            public Enumeration<String> getHeaders(String name) {
                if (name != null && "userid".equals(name.toLowerCase(Locale.ROOT))) {
                    return Collections.enumeration(List.of(String.valueOf(userId)));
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

