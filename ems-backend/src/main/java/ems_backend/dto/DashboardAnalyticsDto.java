package ems_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class DashboardAnalyticsDto {
    private long totalEmployees;
    private long totalDepartments;
    private long assignedEmployees;
    private long unassignedEmployees;
    private double assignmentRate;
    private double averageEmployeesPerDepartment;
    private long emptyDepartmentsCount;
    private DepartmentDistributionDto largestDepartment;
    private DepartmentDistributionDto smallestDepartment;
    private List<DepartmentDistributionDto> departmentDistribution;
    private List<EmailDomainStatDto> emailDomainStats;
}
