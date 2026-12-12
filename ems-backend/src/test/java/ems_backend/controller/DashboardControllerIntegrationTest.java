package ems_backend.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class DashboardControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @WithMockUser(roles = "ADMIN")
    void getDashboardAnalytics_returnsAnalyticsPayloadWithCreatedDepartment() throws Exception {
        mockMvc.perform(post("/api/v1/departments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Analytics QA Dept\",\"description\":\"QA team\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/dashboard/analytics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalEmployees").isNumber())
                .andExpect(jsonPath("$.totalDepartments").isNumber())
                .andExpect(jsonPath("$.assignedEmployees").isNumber())
                .andExpect(jsonPath("$.unassignedEmployees").isNumber())
                .andExpect(jsonPath("$.assignmentRate").isNumber())
                .andExpect(jsonPath("$.averageEmployeesPerDepartment").isNumber())
                .andExpect(jsonPath("$.emptyDepartmentsCount").isNumber())
                .andExpect(jsonPath("$.departmentDistribution").isArray())
                .andExpect(jsonPath("$.departmentDistribution[*].departmentName", hasItem("Analytics QA Dept")))
                .andExpect(jsonPath("$.emailDomainStats").isArray());
    }
}
