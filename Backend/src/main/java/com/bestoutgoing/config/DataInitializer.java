package com.bestoutgoing.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.bestoutgoing.entity.Role;
import com.bestoutgoing.entity.User;
import com.bestoutgoing.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final UserRepository users;
    private final PasswordEncoder encoder;

    @Bean
    CommandLineRunner createInitialAdmin() {
        return args -> {
            String email = "chougulekomal98@gmail.com";
            if (!users.existsByEmail(email)) {
                User admin = new User();
                admin.setName("Komal Chougule");
                admin.setEmail(email);
                admin.setPassword(encoder.encode("Komal@2001"));
                admin.setRole(Role.ADMIN);
                admin.setActive(true);
                users.save(admin);
                System.out.println("Initial admin created: " + email + "Komal@2001");
            }
        };
    }
}
