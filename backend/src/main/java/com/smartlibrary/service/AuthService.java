package com.smartlibrary.service;

import com.smartlibrary.dto.auth.*;
import com.smartlibrary.entity.Member;
import com.smartlibrary.entity.Role;
import com.smartlibrary.entity.User;
import com.smartlibrary.enums.MemberStatus;
import com.smartlibrary.enums.MemberType;
import com.smartlibrary.enums.RoleName;
import com.smartlibrary.enums.UserStatus;
import com.smartlibrary.exception.BadRequestException;
import com.smartlibrary.exception.ConflictException;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.exception.UnauthorizedException;
import com.smartlibrary.repository.MemberRepository;
import com.smartlibrary.repository.RoleRepository;
import com.smartlibrary.repository.UserRepository;
import com.smartlibrary.security.JwtUtils;
import com.smartlibrary.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final AuditLogService auditLogService;

    @Transactional
    public AuthResponse login(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);
        String refreshToken = jwtUtils.generateRefreshToken(loginRequest.getUsername());

        UserPrincipal userDetails = (UserPrincipal) authentication.getPrincipal();
        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        Long memberId = null;
        String memberCode = null;
        Optional<Member> memberOpt = memberRepository.findByUserId(userDetails.getId());
        if (memberOpt.isPresent()) {
            memberId = memberOpt.get().getId();
            memberCode = memberOpt.get().getMemberId();
        }

        auditLogService.log("USER_LOGIN", "User", userDetails.getId().toString(), "User logged in: " + userDetails.getUsername());

        return AuthResponse.builder()
                .token(jwt)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .id(userDetails.getId())
                .username(userDetails.getUsername())
                .email(userDetails.getEmail())
                .fullName(userDetails.getFullName())
                .roles(roles)
                .memberId(memberId)
                .memberCode(memberCode)
                .build();
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new ConflictException("Username is already taken");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Email is already in use");
        }

        User user = User.builder()
                .username(request.getUsername().trim())
                .email(request.getEmail().trim().toLowerCase())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .phone(request.getPhone())
                .status(UserStatus.ACTIVE)
                .build();

        Set<Role> roles = new HashSet<>();
        RoleName roleName = RoleName.ROLE_MEMBER;
        if (request.getRole() != null) {
            try {
                roleName = RoleName.valueOf(request.getRole().toUpperCase());
            } catch (IllegalArgumentException ignored) {
            }
        }
        final RoleName finalRoleName = roleName;
        Role userRole = roleRepository.findByName(finalRoleName)
                .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + finalRoleName));
        roles.add(userRole);
        user.setRoles(roles);

        User savedUser = userRepository.save(user);

        // If member role, create member profile
        Long memberId = null;
        String memberCode = null;
        if (finalRoleName == RoleName.ROLE_MEMBER) {
            memberCode = "MEM-" + LocalDate.now().getYear() + "-" + String.format("%04d", savedUser.getId());
            Member member = Member.builder()
                    .user(savedUser)
                    .memberId(memberCode)
                    .department(request.getDepartment() != null ? request.getDepartment() : "General")
                    .courseDesignation(request.getCourseDesignation() != null ? request.getCourseDesignation() : "Student")
                    .memberType(request.getMemberType() != null ? request.getMemberType() : MemberType.STUDENT)
                    .maxBooksAllowed(request.getMemberType() == MemberType.FACULTY ? 8 : 4)
                    .registrationDate(LocalDate.now())
                    .expiryDate(LocalDate.now().plusYears(1))
                    .status(MemberStatus.ACTIVE)
                    .build();
            Member savedMember = memberRepository.save(member);
            memberId = savedMember.getId();
        }

        auditLogService.log("USER_REGISTER", "User", savedUser.getId().toString(), "New user registered: " + savedUser.getUsername());

        // Auto authenticate and generate tokens
        List<String> roleNames = roles.stream().map(r -> r.getName().name()).collect(Collectors.toList());
        String token = jwtUtils.generateTokenFromUsername(savedUser.getUsername(), savedUser.getId(), roleNames);
        String refreshToken = jwtUtils.generateRefreshToken(savedUser.getUsername());

        return AuthResponse.builder()
                .token(token)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .id(savedUser.getId())
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .fullName(savedUser.getFullName())
                .roles(roleNames)
                .memberId(memberId)
                .memberCode(memberCode)
                .build();
    }

    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        if (!jwtUtils.validateJwtToken(request.getRefreshToken())) {
            throw new UnauthorizedException("Invalid or expired refresh token");
        }

        String username = jwtUtils.getUserNameFromJwtToken(request.getRefreshToken());
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        List<String> roleNames = user.getRoles().stream().map(r -> r.getName().name()).collect(Collectors.toList());
        String newToken = jwtUtils.generateTokenFromUsername(user.getUsername(), user.getId(), roleNames);
        String newRefreshToken = jwtUtils.generateRefreshToken(user.getUsername());

        Long memberId = null;
        String memberCode = null;
        Optional<Member> memberOpt = memberRepository.findByUserId(user.getId());
        if (memberOpt.isPresent()) {
            memberId = memberOpt.get().getId();
            memberCode = memberOpt.get().getMemberId();
        }

        return AuthResponse.builder()
                .token(newToken)
                .refreshToken(newRefreshToken)
                .tokenType("Bearer")
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .roles(roleNames)
                .memberId(memberId)
                .memberCode(memberCode)
                .build();
    }

    @Transactional
    public String forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + request.getEmail()));

        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusHours(2));
        userRepository.save(user);

        auditLogService.log("PASSWORD_RESET_REQUEST", "User", user.getId().toString(), "Reset token requested");
        return token;
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByResetToken(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid reset token"));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Reset token has expired");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);

        auditLogService.log("PASSWORD_RESET_SUCCESS", "User", user.getId().toString(), "Password reset successfully");
    }

    @Transactional
    public User updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (!user.getEmail().equalsIgnoreCase(request.getEmail()) && userRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Email is already taken by another account");
        }

        user.setFullName(request.getFullName().trim());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setPhone(request.getPhone());
        if (request.getAvatarUrl() != null) {
            user.setAvatarUrl(request.getAvatarUrl());
        }

        if (request.getCurrentPassword() != null && request.getNewPassword() != null) {
            if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
                throw new BadRequestException("Current password does not match");
            }
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }

        return userRepository.save(user);
    }
}
