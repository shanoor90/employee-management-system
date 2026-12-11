package ems_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class DepartmentDistributionDto {
    private Long departmentId;
    private String departmentName;
    private long employeeCount;
    private double percentage;
}
