package com.simul_tech.netgenius.controllers;

import com.simul_tech.netgenius.dto.ProfileResponse;
import com.simul_tech.netgenius.dto.ProfileUpdateRequest;
import com.simul_tech.netgenius.exceptions.EmailNotFound;
import com.simul_tech.netgenius.models.User;
import com.simul_tech.netgenius.security.JwtCore;
import com.simul_tech.netgenius.services.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/profile")
@Tag(name = "Profile controller", description = "API for user profile")
public class ProfileController {
    private final JwtCore jwtCore;
    private final UserService userService;

    @GetMapping("/me")
    @Operation(
            summary = "Get current user profile",
            description = "Reads the JWT token from the Authorization header and returns the current user profile",
            security = {@SecurityRequirement(name = "bearerAuth")},
            responses = {
                    @ApiResponse(
                            responseCode = "200",
                            description = "Profile loaded",
                            content = @Content(
                                    examples = @ExampleObject(
                                            value = """
                                            {
                                                "firstName": "Иван",
                                                "lastName": "Иванов",
                                                "middleName": "Иванович",
                                                "email": "ivanov@example.com"
                                            }
                                            """
                                    )
                            )
                    ),
                    @ApiResponse(responseCode = "404", description = "User not found")
            }
    )
    public ResponseEntity<?> getInfo(HttpServletRequest request) {
        String email = extractEmailFromRequest(request);
        try {
            User user = userService.findByEmail(email);
            return ResponseEntity.ok(toProfileResponse(user));
        } catch (EmailNotFound e) {
            log.info("User with email not found {}", e.getMessage());
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, e.getMessage());
        }
    }

    @PutMapping("/me")
    public ResponseEntity<?> updateProfile(HttpServletRequest request, @Valid @RequestBody ProfileUpdateRequest profileUpdateRequest) {
        String email = extractEmailFromRequest(request);
        User user = userService.updateProfile(
                email,
                profileUpdateRequest.getFirstName(),
                profileUpdateRequest.getLastName(),
                profileUpdateRequest.getMiddleName(),
                profileUpdateRequest.getPassword()
        );
        return ResponseEntity.ok(toProfileResponse(user));
    }

    private String extractEmailFromRequest(HttpServletRequest request) {
        String authorizationHeader = request.getHeader("Authorization");
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing or invalid Authorization header");
        }
        String token = authorizationHeader.substring(7);
        return jwtCore.getEmailFromJwt(token);
    }

    private ProfileResponse toProfileResponse(User user) {
        return new ProfileResponse(
                user.getFirstName(),
                user.getLastName(),
                user.getMiddleName(),
                user.getEmail()
        );
    }
}
