
package com.bestoutgoing.security;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    @Value("${app.cors.allowed-origin}")
    private String allowedOrigin;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        return http
            .csrf(csrf -> csrf.disable())

            .cors(cors ->
                cors.configurationSource(corsConfigurationSource())
            )

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            
.authorizeHttpRequests(auth -> auth

    // Public login and registration
    .requestMatchers("/api/auth/**").permitAll()

    // Browser preflight
    .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

    // Faculty management: only ADMIN can create, update or delete
    .requestMatchers(
        HttpMethod.POST, "/api/faculty", "/api/faculty/**"
    ).hasRole("ADMIN")

    .requestMatchers(
        HttpMethod.PUT, "/api/faculty/**"
    ).hasRole("ADMIN")

    .requestMatchers(
        HttpMethod.DELETE, "/api/faculty/**"
    ).hasRole("ADMIN")

    .requestMatchers(
        HttpMethod.GET, "/api/faculty", "/api/faculty/**"
    ).hasAnyRole("ADMIN", "FACULTY")

    // Students: both roles can view
    .requestMatchers(
        HttpMethod.GET, "/api/students", "/api/students/**"
    ).hasAnyRole("ADMIN", "FACULTY")

    // Only ADMIN can modify students
    .requestMatchers(
        "/api/students/**"
    ).hasRole("ADMIN")

    // Achievements: both roles can view
    .requestMatchers(
        HttpMethod.GET, "/api/achievements", "/api/achievements/**"
    ).hasAnyRole("ADMIN", "FACULTY")

    // Only ADMIN can modify achievements
    .requestMatchers(
        "/api/achievements/**"
    ).hasRole("ADMIN")

    // Assignments: both roles can view
    .requestMatchers(
        HttpMethod.GET, "/api/assignments", "/api/assignments/**"
    ).hasAnyRole("ADMIN", "FACULTY")

    // Only ADMIN can create or modify assignments
    .requestMatchers(
        "/api/assignments/**"
    ).hasRole("ADMIN")

    // Marks: ADMIN and FACULTY
    .requestMatchers(
        "/api/marks/**"
    ).hasAnyRole("ADMIN", "FACULTY")

    // Results and reports: both roles can view
    .requestMatchers(
        "/api/results/**",
        "/api/reports/**",
        "/api/ranking/**"
    ).hasAnyRole("ADMIN", "FACULTY")

    // Settings and admin APIs
    .requestMatchers("/api/admin/**").hasRole("ADMIN")
    .requestMatchers("/api/settings/**").hasRole("ADMIN")

    .anyRequest().authenticated()
)

            .addFilterBefore(
                jwtAuthFilter,
                UsernamePasswordAuthenticationFilter.class
            )

            .build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOrigins(List.of(allowedOrigin));

        config.setAllowedMethods(
            List.of("GET", "POST", "PUT", "DELETE", "OPTIONS")
        );

        config.setAllowedHeaders(
            List.of("Authorization", "Content-Type")
        );

        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", config);

        return source;
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
