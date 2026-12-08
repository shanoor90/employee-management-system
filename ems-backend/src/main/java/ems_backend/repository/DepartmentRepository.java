package ems_backend.repository;

import ems_backend.dto.DepartmentDto;
import ems_backend.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DepartmentRepository extends JpaRepository<Department, Long> {

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    @Query("SELECT new ems_backend.dto.DepartmentDto(d.id, d.name, d.description, COUNT(e.id)) " +
            "FROM Department d LEFT JOIN Employee e ON e.department.id = d.id " +
            "GROUP BY d.id, d.name, d.description ORDER BY d.id ASC")
    List<DepartmentDto> findAllWithEmployeeCount();

    @Query("SELECT new ems_backend.dto.DepartmentDto(d.id, d.name, d.description, COUNT(e.id)) " +
            "FROM Department d LEFT JOIN Employee e ON e.department.id = d.id " +
            "WHERE d.id = :departmentId " +
            "GROUP BY d.id, d.name, d.description")
    Optional<DepartmentDto> findByIdWithEmployeeCount(@Param("departmentId") Long departmentId);
}
