package com.rescuelink;

import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.boot.test.context.SpringBootTest;

import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;

import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import org.springframework.http.MediaType;

import org.springframework.transaction.annotation.Transactional;

import org.springframework.security.crypto.password.PasswordEncoder;

import com.rescuelink.user.entity.User;
import com.rescuelink.user.repository.UserRepository;

import com.rescuelink.common.enums.AccountStatus;
import com.rescuelink.common.enums.Role;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import static org.junit.jupiter.api.Assertions.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String email;

    private String phone;

    private static final String PASSWORD =
            "RescueTest@123";

    @BeforeEach
    void setUp() {

        email = "test-" + UUID.randomUUID()
                + "@rescuelink.test";

        phone = "9" + String.format(
                "%09d",
                java.util.concurrent.ThreadLocalRandom
                    .current()
                    .nextInt(1_000_000_000)
        );
    }

    private String registrationBody(
            String role,
            String email,
            String phone) {

        return """
            {
                "fullName": "Integration Test User",
                "email": "%s",
                "phone": "%s",
                "password": "%s",
                "role": "%s"
            }
            """.formatted(
                email,
                phone,
                PASSWORD,
                role
            );
    }

    private String loginBody(String password) {

        return """
            {
                "email": "%s",
                "password": "%s"
            }
            """.formatted(email, password);
    }

    private String registerCustomer()
            throws Exception {

        MvcResult result = mockMvc.perform(
                post("/api/v1/auth/register")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        registrationBody(
                            "CUSTOMER",
                            email,
                            phone
                        )
                    )
            )
            .andExpect(status().isCreated())
            .andReturn();

        JsonNode response = objectMapper.readTree(
                result.getResponse().getContentAsString()
        );

        return response.get("accessToken").asText();
    }

    @Test
    void shouldRegisterCustomer() throws Exception {

        registerCustomer();

        User user = userRepository
                .findByEmail(email)
                .orElseThrow();

        assertEquals(Role.CUSTOMER, user.getRole());

        assertEquals(
                AccountStatus.ACTIVE,
                user.getAccountStatus()
        );

        assertNotEquals(
                PASSWORD,
                user.getPasswordHash()
        );

        assertTrue(
                passwordEncoder.matches(
                    PASSWORD,
                    user.getPasswordHash()
                )
        );

        System.out.println(
                "PASS: Customer registration"
        );
    }

    @Test
    void shouldRegisterMechanic() throws Exception {

        mockMvc.perform(
                post("/api/v1/auth/register")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        registrationBody(
                            "MECHANIC",
                            email,
                            phone
                        )
                    )
            )
            .andExpect(status().isCreated())
            .andExpect(
                jsonPath("$.user.role")
                    .value("MECHANIC")
            );

        System.out.println(
                "PASS: Mechanic registration"
        );
    }

    @Test
    void shouldRejectAdminRegistration()
            throws Exception {

        mockMvc.perform(
                post("/api/v1/auth/register")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        registrationBody(
                            "ADMIN",
                            email,
                            phone
                        )
                    )
            )
            .andExpect(status().isBadRequest());

        assertFalse(
                userRepository.existsByEmail(email)
        );

        System.out.println(
                "PASS: Public admin registration rejected"
        );
    }

    @Test
    void shouldRejectDuplicateEmail()
            throws Exception {

        registerCustomer();

        mockMvc.perform(
                post("/api/v1/auth/register")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        registrationBody(
                            "CUSTOMER",
                            email,
                            phone
                        )
                    )
            )
            .andExpect(status().isConflict());

        System.out.println(
                "PASS: Duplicate registration rejected"
        );
    }

    @Test
    void shouldRejectDuplicatePhone()
            throws Exception {

        registerCustomer();

        String anotherEmail =
                UUID.randomUUID() + "@rescuelink.test";

        mockMvc.perform(
                post("/api/v1/auth/register")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        registrationBody(
                            "CUSTOMER",
                            anotherEmail,
                            phone
                        )
                    )
            )
            .andExpect(status().isConflict());

        System.out.println(
                "PASS: Duplicate phone rejected"
        );
    }

    @Test
    void shouldLoginSuccessfully()
            throws Exception {

        registerCustomer();

        mockMvc.perform(
                post("/api/v1/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(loginBody(PASSWORD))
            )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.accessToken").isNotEmpty())
            .andExpect(jsonPath("$.tokenType").value("Bearer"))
            .andExpect(jsonPath("$.expiresIn").value(1800))
            .andExpect(jsonPath("$.user.email").value(email));

        System.out.println(
                "PASS: Login successful"
        );
    }

    @Test
    void shouldRejectIncorrectPassword()
            throws Exception {

        registerCustomer();

        mockMvc.perform(
                post("/api/v1/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        loginBody("IncorrectPassword123")
                    )
            )
            .andExpect(status().isUnauthorized());

        System.out.println(
                "PASS: Incorrect password rejected"
        );
    }

    @Test
    void shouldRejectUnknownUser()
            throws Exception {

        mockMvc.perform(
                post("/api/v1/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(loginBody(PASSWORD))
            )
            .andExpect(status().isUnauthorized());

        System.out.println(
                "PASS: Unknown user rejected"
        );
    }

    @Test
    void shouldAccessCurrentUserWithJwt()
            throws Exception {

        String token = registerCustomer();

        mockMvc.perform(
                get("/api/v1/auth/me")
                    .header(
                        "Authorization",
                        "Bearer " + token
                    )
            )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value(email))
            .andExpect(jsonPath("$.role").value("CUSTOMER"))
            .andExpect(jsonPath("$.passwordHash").doesNotExist());

        System.out.println(
                "PASS: Authenticated user access"
        );
    }

    @Test
    void shouldRejectMissingJwt()
            throws Exception {

        mockMvc.perform(
                get("/api/v1/auth/me")
            )
            .andExpect(status().isUnauthorized());

        System.out.println(
                "PASS: Missing JWT rejected"
        );
    }

    @Test
    void shouldRejectInvalidJwt()
            throws Exception {

        mockMvc.perform(
                get("/api/v1/auth/me")
                    .header(
                        "Authorization",
                        "Bearer invalid-token"
                    )
            )
            .andExpect(status().isUnauthorized());

        System.out.println(
                "PASS: Invalid JWT rejected"
        );
    }

    @Test
    void shouldRejectCustomerAccessingAdminApi()
            throws Exception {

        String token = registerCustomer();

        mockMvc.perform(
                get("/api/v1/admin/dashboard")
                    .header(
                        "Authorization",
                        "Bearer " + token
                    )
            )
            .andExpect(status().isForbidden());

        System.out.println(
                "PASS: Role-based authorization"
        );
    }

    @Test
    void shouldRejectSuspendedAccountJwt()
            throws Exception {

        String token = registerCustomer();

        User user = userRepository
                .findByEmail(email)
                .orElseThrow();

        user.setAccountStatus(
                AccountStatus.SUSPENDED
        );

        userRepository.saveAndFlush(user);

        mockMvc.perform(
                get("/api/v1/auth/me")
                    .header(
                        "Authorization",
                        "Bearer " + token
                    )
            )
            .andExpect(status().isUnauthorized());

        System.out.println(
                "PASS: Suspended account JWT rejected"
        );
    }

    @Test
    void shouldRejectSuspendedAccountLogin()
            throws Exception {

        registerCustomer();

        User user = userRepository
                .findByEmail(email)
                .orElseThrow();

        user.setAccountStatus(
                AccountStatus.SUSPENDED
        );

        userRepository.saveAndFlush(user);

        mockMvc.perform(
                post("/api/v1/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(loginBody(PASSWORD))
            )
            .andExpect(status().isUnauthorized());

        System.out.println(
                "PASS: Suspended account login rejected"
        );
    }

    @Test
    void shouldRejectInvalidEmail()
            throws Exception {

        mockMvc.perform(
                post("/api/v1/auth/register")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        registrationBody(
                            "CUSTOMER",
                            "invalid-email",
                            phone
                        )
                    )
            )
            .andExpect(status().isBadRequest());

        System.out.println(
                "PASS: Invalid email rejected"
        );
    }
}