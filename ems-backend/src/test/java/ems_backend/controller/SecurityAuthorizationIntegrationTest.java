package ems_backend.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class SecurityAuthorizationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void unauthenticatedRequests_returnUnauthorized() throws Exception {
        mockMvc.perform(get("/api/v1/employees")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/dashboard/analytics")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/users")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "EMPLOYEE")
    void employeeRole_canReadButCannotMutateOrAccessUsers() throws Exception {
        mockMvc.perform(get("/api/v1/employees")).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/departments")).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/dashboard/analytics")).andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"firstName\":\"A\",\"lastName\":\"B\",\"email\":\"a@b.com\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/v1/departments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Test\",\"description\":\"Desc\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/users")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "HR_MANAGER")
    void hrManagerRole_canCreateDepartmentButCannotDeleteDepartmentOrAccessUsers() throws Exception {
        mockMvc.perform(post("/api/v1/departments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"HR Test Dept\",\"description\":\"Test\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(delete("/api/v1/departments/999")).andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/users")).andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminRole_canAccessUserManagement() throws Exception {
        mockMvc.perform(get("/api/v1/users")).andExpect(status().isOk());
    }
}
