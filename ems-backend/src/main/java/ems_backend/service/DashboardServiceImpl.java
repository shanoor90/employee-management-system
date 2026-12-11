package ems_backend.service;

import ems_backend.dto.DashboardAnalyticsDto;
import ems_backend.dto.DepartmentDistributionDto;
import ems_backend.dto.DepartmentDto;
import ems_backend.dto.EmailDomainStatDto;
import ems_backend.repository.DepartmentRepository;
import ems_backend.repository.EmployeeRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private static final int MAX_EMAIL_DOMAINS = 5;

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;

    @Override
    @Transactional(readOnly = true)
    public DashboardAnalyticsDto getDashboardAnalytics() {
        long totalEmployees = employeeRepository.count();
        long unassignedEmployees = employeeRepository.countByDepartmentIsNull();
        long assignedEmployees = Math.max(0L, totalEmployees - unassignedEmployees);

        List<DepartmentDto> departments = departmentRepository.findAllWithEmployeeCount();
        long totalDepartments = departments.size();

        List<DepartmentDistributionDto> distribution = departments.stream()
                .map(dept -> {
                    long count = dept.getEmployeeCount() == null ? 0L : dept.getEmployeeCount();
                    double percentage = calculatePercentage(count, totalEmployees);
                    return new DepartmentDistributionDto(
                            dept.getId(),
                            dept.getName(),
                            count,
                            percentage
                    );
                })
                .sorted(Comparator.comparingLong(DepartmentDistributionDto::getEmployeeCount)
                        .reversed()
                        .thenComparing(DepartmentDistributionDto::getDepartmentName, String.CASE_INSENSITIVE_ORDER))
                .toList();

        long emptyDepartmentsCount = distribution.stream()
                .filter(dept -> dept.getEmployeeCount() == 0L)
                .count();

        DepartmentDistributionDto largestDepartment = distribution.isEmpty() ? null : distribution.get(0);
        DepartmentDistributionDto smallestDepartment = distribution.isEmpty()
                ? null
                : distribution.get(distribution.size() - 1);

        double averageEmployeesPerDepartment = totalDepartments > 0
                ? roundToOneDecimal((double) assignedEmployees / totalDepartments)
                : 0.0;
        double assignmentRate = calculatePercentage(assignedEmployees, totalEmployees);

        List<EmailDomainStatDto> emailDomainStats = buildEmailDomainStats(
                employeeRepository.findAllEmails(),
                totalEmployees
        );

        return new DashboardAnalyticsDto(
                totalEmployees,
                totalDepartments,
                assignedEmployees,
                unassignedEmployees,
                assignmentRate,
                averageEmployeesPerDepartment,
                emptyDepartmentsCount,
                largestDepartment,
                smallestDepartment,
                distribution,
                emailDomainStats
        );
    }

    private List<EmailDomainStatDto> buildEmailDomainStats(List<String> emails, long totalEmployees) {
        if (emails == null || emails.isEmpty()) {
            return List.of();
        }

        Map<String, Long> domainCounts = emails.stream()
                .map(this::extractDomain)
                .filter(domain -> domain != null && !domain.isEmpty())
                .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));

        return domainCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue()
                        .reversed()
                        .thenComparing(Map.Entry.comparingByKey()))
                .limit(MAX_EMAIL_DOMAINS)
                .map(entry -> new EmailDomainStatDto(
                        entry.getKey(),
                        entry.getValue(),
                        calculatePercentage(entry.getValue(), totalEmployees)
                ))
                .toList();
    }

    private String extractDomain(String email) {
        if (email == null) {
            return null;
        }
        int atIndex = email.lastIndexOf('@');
        if (atIndex < 0 || atIndex == email.length() - 1) {
            return null;
        }
        return email.substring(atIndex + 1).trim().toLowerCase(Locale.ROOT);
    }

    private double calculatePercentage(long part, long total) {
        if (total <= 0) {
            return 0.0;
        }
        return roundToOneDecimal((part * 100.0) / total);
    }

    private double roundToOneDecimal(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
