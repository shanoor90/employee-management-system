package ems_backend.service;

import ems_backend.dto.DashboardAnalyticsDto;
import ems_backend.dto.DepartmentDto;
import ems_backend.repository.DepartmentRepository;
import ems_backend.repository.EmployeeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DashboardServiceImplTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @Mock
    private DepartmentRepository departmentRepository;

    @InjectMocks
    private DashboardServiceImpl dashboardService;

    @Test
    void getDashboardAnalytics_computesCountsDistributionAndStats() {
        when(employeeRepository.count()).thenReturn(10L);
        when(employeeRepository.countByDepartmentIsNull()).thenReturn(2L);
        when(departmentRepository.findAllWithEmployeeCount()).thenReturn(List.of(
                new DepartmentDto(1L, "Engineering", "Tech", 5L),
                new DepartmentDto(2L, "HR", "People", 3L),
                new DepartmentDto(3L, "Legal", "Compliance", 0L)
        ));
        when(employeeRepository.findAllEmails()).thenReturn(List.of(
                "a@acme.com",
                "b@ACME.COM",
                "c@acme.com",
                "d@gmail.com",
                "invalid-email"
        ));

        DashboardAnalyticsDto result = dashboardService.getDashboardAnalytics();

        assertEquals(10L, result.getTotalEmployees());
        assertEquals(3L, result.getTotalDepartments());
        assertEquals(8L, result.getAssignedEmployees());
        assertEquals(2L, result.getUnassignedEmployees());
        assertEquals(80.0, result.getAssignmentRate());
        assertEquals(2.7, result.getAverageEmployeesPerDepartment());
        assertEquals(1L, result.getEmptyDepartmentsCount());

        assertEquals("Engineering", result.getLargestDepartment().getDepartmentName());
        assertEquals(5L, result.getLargestDepartment().getEmployeeCount());
        assertEquals(50.0, result.getLargestDepartment().getPercentage());

        assertEquals("Legal", result.getSmallestDepartment().getDepartmentName());
        assertEquals(0L, result.getSmallestDepartment().getEmployeeCount());

        assertEquals(3, result.getDepartmentDistribution().size());
        assertEquals("Engineering", result.getDepartmentDistribution().get(0).getDepartmentName());
        assertEquals("HR", result.getDepartmentDistribution().get(1).getDepartmentName());
        assertEquals("Legal", result.getDepartmentDistribution().get(2).getDepartmentName());

        assertEquals(2, result.getEmailDomainStats().size());
        assertEquals("acme.com", result.getEmailDomainStats().get(0).getDomain());
        assertEquals(3L, result.getEmailDomainStats().get(0).getEmployeeCount());
        assertEquals(30.0, result.getEmailDomainStats().get(0).getPercentage());
        assertEquals("gmail.com", result.getEmailDomainStats().get(1).getDomain());
        assertEquals(1L, result.getEmailDomainStats().get(1).getEmployeeCount());
    }

    @Test
    void getDashboardAnalytics_handlesEmptyDatabase() {
        when(employeeRepository.count()).thenReturn(0L);
        when(employeeRepository.countByDepartmentIsNull()).thenReturn(0L);
        when(departmentRepository.findAllWithEmployeeCount()).thenReturn(List.of());
        when(employeeRepository.findAllEmails()).thenReturn(List.of());

        DashboardAnalyticsDto result = dashboardService.getDashboardAnalytics();

        assertEquals(0L, result.getTotalEmployees());
        assertEquals(0L, result.getTotalDepartments());
        assertEquals(0L, result.getAssignedEmployees());
        assertEquals(0L, result.getUnassignedEmployees());
        assertEquals(0.0, result.getAssignmentRate());
        assertEquals(0.0, result.getAverageEmployeesPerDepartment());
        assertEquals(0L, result.getEmptyDepartmentsCount());
        assertNull(result.getLargestDepartment());
        assertNull(result.getSmallestDepartment());
        assertTrue(result.getDepartmentDistribution().isEmpty());
        assertTrue(result.getEmailDomainStats().isEmpty());
    }
}
