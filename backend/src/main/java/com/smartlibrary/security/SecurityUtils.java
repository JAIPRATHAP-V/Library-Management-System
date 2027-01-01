package com.smartlibrary.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class SecurityUtils {

    public static Optional<UserPrincipal> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof UserPrincipal) {
            return Optional.of((UserPrincipal) authentication.getPrincipal());
        }
        return Optional.empty();
    }

    public static Long getCurrentUserId() {
        return getCurrentUser().map(UserPrincipal::getId).orElse(null);
    }

    public static String getCurrentUsername() {
        return getCurrentUser().map(UserPrincipal::getUsername).orElse(null);
    }

    public static boolean hasRole(String role) {
        return getCurrentUser().map(user ->
                user.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(role))
        ).orElse(false);
    }
}
