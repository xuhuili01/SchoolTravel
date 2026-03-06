package com.campus.guide;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.campus.guide.mapper")
public class CampusGuideApplication {

    public static void main(String[] args) {
        SpringApplication.run(CampusGuideApplication.class, args);
    }
}


