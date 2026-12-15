package ems_backend.service;

import ems_backend.dto.DepartmentDto;
import ems_backend.dto.EmployeeDto;
import ems_backend.entity.Department;
import ems_backend.exception.ConflictException;
import ems_backend.exception.ResourceNotFoundException;
import ems_backend.mapper.DepartmentMapper;
import ems_backend.mapper.EmployeeMapper;
import ems_backend.repository.DepartmentRepository;
import ems_backend.repository.EmployeeRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@AllArgsConstructor
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    @Override
    @Transactional
    public DepartmentDto createDepartment(DepartmentDto departmentDto) {
        if (departmentDto == null) {
            throw new IllegalArgumentException("Department payload is required.");
        }
        String normalizedName = normalizeName(departmentDto.getName());
        if (departmentRepository.existsByNameIgnoreCase(normalizedName)) {
            throw new ConflictException("Department already exists with name: " + normalizedName);
        }

        Department department = new Department();
        department.setName(normalizedName);
        department.setDescription(normalizeDescription(departmentDto.getDescription()));

        Department saved = departmentRepository.save(department);
        return DepartmentMapper.mapToDepartmentDto(saved, 0L);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DepartmentDto> getAllDepartments() {
        return departmentRepository.findAllWithEmployeeCount();
    }

    @Override
    @Transactional(readOnly = true)
    public DepartmentDto getDepartmentById(Long departmentId) {
        return departmentRepository.findByIdWithEmployeeCount(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department does not exist with id: " + departmentId));
    }

    @Override
    @Transactional
    public DepartmentDto updateDepartment(Long departmentId, DepartmentDto updatedDepartment) {
        if (updatedDepartment == null) {
            throw new IllegalArgumentException("Department payload is required.");
        }
        Department department = findDepartmentOrThrow(departmentId);
        String normalizedName = normalizeName(updatedDepartment.getName());

        if (departmentRepository.existsByNameIgnoreCaseAndIdNot(normalizedName, departmentId)) {
            throw new ConflictException("Department already exists with name: " + normalizedName);
        }

        department.setName(normalizedName);
        department.setDescription(normalizeDescription(updatedDepartment.getDescription()));

        Department saved = departmentRepository.save(department);
        long assignedCount = employeeRepository.countByDepartmentId(departmentId);
        return DepartmentMapper.mapToDepartmentDto(saved, assignedCount);
    }

    @Override
    @Transactional
    public void deleteDepartment(Long departmentId) {
        Department department = findDepartmentOrThrow(departmentId);
        long assignedCount = employeeRepository.countByDepartmentId(departmentId);
        if (assignedCount > 0) {
            throw new ConflictException(
                    "Cannot delete department '" + department.getName() + "' because it has "
                            + assignedCount + " assigned employee(s)."
            );
        }
        departmentRepository.deleteById(departmentId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeeDto> getEmployeesByDepartment(Long departmentId) {
        findDepartmentOrThrow(departmentId);
        return employeeRepository.findByDepartmentIdOrderByIdAsc(departmentId)
                .stream()
                .map(EmployeeMapper::mapToEmployeeDto)
                .toList();
    }

    private Department findDepartmentOrThrow(Long departmentId) {
        return departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department does not exist with id: " + departmentId));
    }

    private String normalizeName(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Department name is required.");
        }
        return name.trim();
    }

    private String normalizeDescription(String description) {
        return description == null ? "" : description.trim();
    }
}
