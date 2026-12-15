import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { deleteDepartment, listDepartments } from '../Services/DepartmentService'
import { getApiErrorMessage } from '../Services/apiError'
import { useAuth } from '../Context/authContextInstance'

const ListDepartmentComponent = () => {
    const { canManageDepartments, canDeleteDepartments } = useAuth()
    const [departments, setDepartments] = useState([])
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const location = useLocation()
    const [successMessage, setSuccessMessage] = useState(location.state?.successMessage ?? '')
    const navigate = useNavigate()

    useEffect(() => {
        if (location.state?.successMessage) {
            navigate(location.pathname, { replace: true, state: null })
        }
    }, [location.pathname, location.state, navigate])

    function fetchDepartments() {
        listDepartments()
            .then((response) => {
                setErrorMessage('')
                setDepartments(response.data ?? [])
            })
            .catch((error) => {
                console.error('Failed to load departments:', error)
                setErrorMessage(getApiErrorMessage(error, 'Unable to load departments.'))
            })
            .finally(() => {
                setLoading(false)
            })
    }

    useEffect(() => {
        let active = true
        listDepartments()
            .then((response) => {
                if (active) {
                    setDepartments(response.data ?? [])
                }
            })
            .catch((error) => {
                console.error('Failed to load departments:', error)
                if (active) {
                    setErrorMessage(getApiErrorMessage(error, 'Unable to load departments.'))
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false)
                }
            })
        return () => {
            active = false
        }
    }, [])

    function handleDelete(department) {
        if (department.employeeCount > 0) {
            setErrorMessage(
                `Cannot delete "${department.name}" because ${department.employeeCount} employee(s) are assigned to it.`
            )
            return
        }
        if (!window.confirm(`Are you sure you want to delete department "${department.name}"?`)) {
            return
        }
        setErrorMessage('')
        setSuccessMessage('')
        deleteDepartment(department.id)
            .then(() => {
                setSuccessMessage(`Department "${department.name}" deleted successfully.`)
                fetchDepartments()
            })
            .catch((error) => {
                setErrorMessage(getApiErrorMessage(error, 'Unable to delete department.'))
            })
    }

    return (
        <div className='container mt-3 mb-5'>
            <h2 className='text-center mb-3'>List of Departments</h2>
            <div className='d-flex justify-content-between align-items-center mb-2'>
                {canManageDepartments && (
                    <button className='btn btn-primary' onClick={() => navigate('/add-department')}>
                        Add Department
                    </button>
                )}
            </div>

            {successMessage && (
                <div className='alert alert-success alert-dismissible fade show' role='alert'>
                    {successMessage}
                    <button
                        type='button'
                        className='btn-close'
                        aria-label='Close'
                        onClick={() => setSuccessMessage('')}
                    />
                </div>
            )}

            {errorMessage && (
                <div className='alert alert-danger' role='alert'>
                    {errorMessage}
                </div>
            )}

            <table className='table table-striped table-bordered'>
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Department Name</th>
                        <th>Description</th>
                        <th>Employee Count</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan={5} className='text-center text-muted'>
                                Loading departments...
                            </td>
                        </tr>
                    ) : departments.length === 0 ? (
                        <tr>
                            <td colSpan={5} className='text-center text-muted'>
                                No departments found.
                            </td>
                        </tr>
                    ) : (
                        departments.map((department, index) => (
                            <tr key={department.id}>
                                <td>{index + 1}</td>
                                <td>{department.name}</td>
                                <td>{department.description || '-'}</td>
                                <td>
                                    <span className='badge bg-secondary'>{department.employeeCount}</span>
                                </td>
                                <td>
                                    <div className='d-flex gap-2 flex-wrap'>
                                        <button
                                            className='btn btn-outline-primary btn-sm'
                                            onClick={() => navigate(`/departments/${department.id}/employees`)}
                                        >
                                            Employees
                                        </button>
                                        {canManageDepartments && (
                                            <button
                                                className='btn btn-info btn-sm'
                                                onClick={() => navigate(`/update-department/${department.id}`)}
                                            >
                                                Update
                                            </button>
                                        )}
                                        {canDeleteDepartments && (
                                            <button
                                                className='btn btn-danger btn-sm'
                                                onClick={() => handleDelete(department)}
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    )
}

export default ListDepartmentComponent
