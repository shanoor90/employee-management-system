import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getDepartmentById, getDepartmentEmployees } from '../Services/DepartmentService'
import { getApiErrorMessage } from '../Services/apiError'
import { useAuth } from '../Context/authContextInstance'

const DepartmentEmployeesView = ({ id }) => {
    const { canManageEmployees } = useAuth()
    const navigate = useNavigate()
    const [department, setDepartment] = useState(null)
    const [employees, setEmployees] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        let active = true

        Promise.all([getDepartmentById(id), getDepartmentEmployees(id)])
            .then(([deptResponse, empResponse]) => {
                if (!active) {
                    return
                }
                setDepartment(deptResponse.data)
                setEmployees(empResponse.data ?? [])
            })
            .catch((error) => {
                console.error('Failed to load department employees:', error)
                if (active) {
                    setErrorMessage(getApiErrorMessage(error, 'Unable to load department employees.'))
                }
            })
            .finally(() => {
                if (active) {
                    setIsLoading(false)
                }
            })

        return () => {
            active = false
        }
    }, [id])

    return (
        <div className='container mt-3 mb-5'>
            <div className='d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2'>
                <div>
                    <h2 className='mb-1'>
                        {department ? `${department.name} — Employees` : 'Department Employees'}
                    </h2>
                    {department?.description && (
                        <p className='text-muted mb-0'>{department.description}</p>
                    )}
                </div>
                <button className='btn btn-secondary' onClick={() => navigate('/departments')}>
                    Back to Departments
                </button>
            </div>

            {errorMessage && (
                <div className='alert alert-danger' role='alert'>
                    {errorMessage}
                </div>
            )}
            {isLoading && <div role='status'>Loading employees...</div>}

            {!isLoading && !errorMessage && (
                <>
                    <p className='text-muted'>
                        Total assigned employees: <strong>{employees.length}</strong>
                    </p>
                    <table className='table table-striped table-bordered'>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>First Name</th>
                                <th>Last Name</th>
                                <th>Email</th>
                                {canManageEmployees && <th>Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {employees.length === 0 ? (
                                <tr>
                                    <td colSpan={canManageEmployees ? 5 : 4} className='text-center text-muted'>
                                        No employees assigned to this department.
                                    </td>
                                </tr>
                            ) : (
                                employees.map((employee, index) => (
                                    <tr key={employee.id}>
                                        <td>{index + 1}</td>
                                        <td>{employee.firstName}</td>
                                        <td>{employee.lastName}</td>
                                        <td>{employee.email}</td>
                                        {canManageEmployees && (
                                            <td>
                                                <button
                                                    className='btn btn-info btn-sm'
                                                    onClick={() => navigate(`/update-employee/${employee.id}`)}
                                                >
                                                    Edit / Reassign
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </>
            )}
        </div>
    )
}

const DepartmentEmployeesComponent = () => {
    const { id } = useParams()
    return <DepartmentEmployeesView key={id} id={id} />
}

export default DepartmentEmployeesComponent
