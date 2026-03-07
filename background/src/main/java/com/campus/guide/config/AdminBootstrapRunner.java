package com.campus.guide.config;

import com.campus.guide.entity.AdminUser;
import com.campus.guide.mapper.AdminUserMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    private final AdminUserMapper adminUserMapper;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Value("${admin.bootstrap.username:admin}")
    private String bootstrapUsername;

    @Value("${admin.bootstrap.password:admin123456}")
    private String bootstrapPassword;

    public AdminBootstrapRunner(AdminUserMapper adminUserMapper) {
        this.adminUserMapper = adminUserMapper;
    }

    @Override
    public void run(ApplicationArguments args) {
        int count = adminUserMapper.countAll();
        if (count > 0) {
            return;
        }

        AdminUser admin = new AdminUser();
        admin.setUsername(bootstrapUsername);
        admin.setPasswordHash(passwordEncoder.encode(bootstrapPassword));
        admin.setEnabled(true);
        adminUserMapper.insert(admin);
    }
}
