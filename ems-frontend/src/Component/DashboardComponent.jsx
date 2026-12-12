import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getDashboardAnalytics } from '../Services/DashboardService'
import { getApiErrorMessage } from '../Services/apiError'
import { useAuth } from '../Context/authContextInstance'

const CHART_COLORS = [
    '#0d6efd',
    '#198754',
    '#0dcaf0',
    '#ffc107',
    '#6f42c1',
    '#fd7e14',
    '#20c997',
    '#d63384',
]

const UNASSIGNED_COLOR = '#adb5bd'

const DonutChart = ({ segments, totalEmployees }) => {
    const size = 210
    const strokeWidth = 30
    const radius = (size - strokeWidth) / 2
    const circumference = 2 * Math.PI * radius
    const nonZeroSegments = segments.filter((segment) => segment.employeeCount > 0)
    const totalInSegments = nonZeroSegments.reduce((sum, item) => sum + item.employeeCount, 0)

    let cumulativeLength = 0

    return (
        <div className='d-flex flex-column align-items-center'>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role='img' aria-label='Department distribution chart'>
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill='transparent'
                    stroke='#e9ecef'
                    strokeWidth={strokeWidth}
                />
                {totalInSegments > 0 &&
                    nonZeroSegments.map((segment) => {
                        const segmentLength = (segment.employeeCount / totalInSegments) * circumference
                        const dashArray = `${segmentLength} ${circumference - segmentLength}`
                        const dashOffset = -cumulativeLength
                        cumulativeLength += segmentLength

                        return (
                            <circle
                                key={segment.key}
                                cx={size / 2}
                                cy={size / 2}
                                r={radius}
                                fill='transparent'
                                stroke={segment.color}
                                strokeWidth={strokeWidth}
                                strokeDasharray={dashArray}
                                strokeDashoffset={dashOffset}
                                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                            >
                                <title>{`${segment.label}: ${segment.employeeCount} (${segment.percentage}%)`}</title>
                            </circle>
                        )
                    })}
                <text
                    x='50%'
                    y='47%'
                    textAnchor='middle'
                    dominantBaseline='middle'
                    className='fw-bold'
                    style={{ fontSize: '1.6rem', fill: '#212529' }}
                >
                    {totalEmployees}
                </text>
                <text
                    x='50%'
                    y='60%'
                    textAnchor='middle'
                    dominantBaseline='middle'
                    style={{ fontSize: '0.78rem', fill: '#6c757d' }}
                >
                    Employees
                </text>
            </svg>
        </div>
    )
}

const DashboardComponent = () => {
    const { canManageEmployees } = useAuth()
    const [analytics, setAnalytics] = useState(null)
    const [loading, setLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const navigate = useNavigate()

    const loadAnalytics = useCallback(() => {
        return getDashboardAnalytics()
            .then((response) => {
                setErrorMessage('')
                setAnalytics(response.data)
            })
            .catch((error) => {
                console.error('Failed to load dashboard analytics:', error)
                setErrorMessage(getApiErrorMessage(error, 'Unable to load dashboard analytics.'))
            })
            .finally(() => {
                setLoading(false)
            })
    }, [])

    useEffect(() => {
        loadAnalytics()
    }, [loadAnalytics])

    function handleRefresh() {
        setLoading(true)
        loadAnalytics()
    }

    const distribution = analytics?.departmentDistribution ?? []
    const emailDomainStats = analytics?.emailDomainStats ?? []
    const totalEmployees = analytics?.totalEmployees ?? 0
    const totalDepartments = analytics?.totalDepartments ?? 0
    const assignedEmployees = analytics?.assignedEmployees ?? 0
    const unassignedEmployees = analytics?.unassignedEmployees ?? 0
    const emptyDepartmentsCount = analytics?.emptyDepartmentsCount ?? 0
    const activeDepartmentsCount = Math.max(0, totalDepartments - emptyDepartmentsCount)

    const chartSegments = distribution.map((dept, index) => ({
        key: `dept-${dept.departmentId}`,
        label: dept.departmentName,
        employeeCount: dept.employeeCount,
        percentage: dept.percentage,
        color: CHART_COLORS[index % CHART_COLORS.length],
    }))

    if (unassignedEmployees > 0) {
        const unassignedPct = totalEmployees > 0
            ? Math.round(((unassignedEmployees * 100) / totalEmployees) * 10) / 10
            : 0
        chartSegments.push({
            key: 'unassigned',
            label: 'Unassigned',
            employeeCount: unassignedEmployees,
            percentage: unassignedPct,
            color: UNASSIGNED_COLOR,
        })
    }

    return (
        <div className='container mt-4 mb-5 pb-4'>
            <div className='d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4'>
                <div>
                    <h2 className='mb-1'>Dashboard Analytics</h2>
                    <p className='text-muted mb-0'>
                        Overview of total employees, department distribution, and workforce statistics.
                    </p>
                </div>
                <div className='d-flex gap-2 flex-wrap'>
                    <button
                        type='button'
                        className='btn btn-outline-secondary'
                        onClick={handleRefresh}
                        disabled={loading}
                    >
                        {loading ? 'Refreshing...' : 'Refresh'}
                    </button>
                    {canManageEmployees && (
                        <button
                            type='button'
                            className='btn btn-primary'
                            onClick={() => navigate('/add-employee')}
                        >
                            Add Employee
                        </button>
                    )}
                    <button
                        type='button'
                        className='btn btn-outline-primary'
                        onClick={() => navigate('/departments')}
                    >
                        Manage Departments
                    </button>
                </div>
            </div>

            {errorMessage && (
                <div className='alert alert-danger' role='alert'>
                    {errorMessage}
                </div>
            )}

            {loading && !analytics ? (
                <div className='text-center py-5'>
                    <div className='spinner-border text-primary' role='status'>
                        <span className='visually-hidden'>Loading dashboard analytics...</span>
                    </div>
                    <p className='text-muted mt-2 mb-0'>Loading dashboard analytics...</p>
                </div>
            ) : analytics ? (
                <>
                    {/* KPI Summary Cards */}
                    <div className='row g-3 mb-4'>
                        <div className='col-12 col-sm-6 col-xl-3'>
                            <div className='card h-100 shadow-sm border-0 bg-light'>
                                <div className='card-body'>
                                    <div className='text-muted small text-uppercase fw-semibold'>
                                        Total Employees
                                    </div>
                                    <div className='display-6 fw-bold my-1 text-primary'>
                                        {totalEmployees}
                                    </div>
                                    <div className='small text-muted'>
                                        {assignedEmployees} assigned · {unassignedEmployees} unassigned
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className='col-12 col-sm-6 col-xl-3'>
                            <div className='card h-100 shadow-sm border-0 bg-light'>
                                <div className='card-body'>
                                    <div className='text-muted small text-uppercase fw-semibold'>
                                        Total Departments
                                    </div>
                                    <div className='display-6 fw-bold my-1 text-success'>
                                        {totalDepartments}
                                    </div>
                                    <div className='small text-muted'>
                                        {activeDepartmentsCount} active · {emptyDepartmentsCount} empty
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className='col-12 col-sm-6 col-xl-3'>
                            <div className='card h-100 shadow-sm border-0 bg-light'>
                                <div className='card-body'>
                                    <div className='text-muted small text-uppercase fw-semibold'>
                                        Avg. per Department
                                    </div>
                                    <div className='display-6 fw-bold my-1 text-info'>
                                        {analytics.averageEmployeesPerDepartment}
                                    </div>
                                    <div className='small text-muted'>
                                        Assigned employees per department
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className='col-12 col-sm-6 col-xl-3'>
                            <div className='card h-100 shadow-sm border-0 bg-light'>
                                <div className='card-body'>
                                    <div className='text-muted small text-uppercase fw-semibold'>
                                        Largest Department
                                    </div>
                                    <div className='h4 fw-bold my-2 text-dark text-truncate'>
                                        {analytics.largestDepartment ? (
                                            <Link
                                                to={`/departments/${analytics.largestDepartment.departmentId}/employees`}
                                                className='text-decoration-none'
                                            >
                                                {analytics.largestDepartment.departmentName}
                                            </Link>
                                        ) : (
                                            'N/A'
                                        )}
                                    </div>
                                    <div className='small text-muted'>
                                        {analytics.largestDepartment
                                            ? `${analytics.largestDepartment.employeeCount} employees (${analytics.largestDepartment.percentage}%)`
                                            : 'No departments created yet'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Department Distribution */}
                    <div className='row g-4 mb-4'>
                        <div className='col-12 col-lg-5'>
                            <div className='card h-100 shadow-sm'>
                                <div className='card-header bg-white fw-semibold'>
                                    Department Distribution
                                </div>
                                <div className='card-body d-flex flex-column justify-content-center'>
                                    {totalEmployees === 0 ? (
                                        <p className='text-muted text-center my-4 mb-4'>
                                            No employees available to chart yet.
                                        </p>
                                    ) : (
                                        <>
                                            <DonutChart
                                                segments={chartSegments}
                                                totalEmployees={totalEmployees}
                                            />
                                            <div className='mt-3 d-flex flex-wrap justify-content-center gap-3'>
                                                {chartSegments.map((segment) => (
                                                    <div
                                                        key={segment.key}
                                                        className='d-flex align-items-center gap-1 small'
                                                    >
                                                        <span
                                                            style={{
                                                                width: 10,
                                                                height: 10,
                                                                borderRadius: '50%',
                                                                backgroundColor: segment.color,
                                                                display: 'inline-block',
                                                            }}
                                                        />
                                                        <span>
                                                            {segment.label} ({segment.employeeCount})
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className='col-12 col-lg-7'>
                            <div className='card h-100 shadow-sm'>
                                <div className='card-header bg-white d-flex justify-content-between align-items-center'>
                                    <span className='fw-semibold'>Employees by Department</span>
                                    <Link to='/departments' className='btn btn-sm btn-outline-secondary'>
                                        View All
                                    </Link>
                                </div>
                                <div className='card-body'>
                                    {distribution.length === 0 && unassignedEmployees === 0 ? (
                                        <p className='text-muted text-center my-4'>
                                            No departments found. Create a department to see distribution.
                                        </p>
                                    ) : (
                                        <div className='d-flex flex-column gap-3'>
                                            {distribution.map((dept, index) => (
                                                <div key={dept.departmentId}>
                                                    <div className='d-flex justify-content-between align-items-center mb-1'>
                                                        <Link
                                                            to={`/departments/${dept.departmentId}/employees`}
                                                            className='fw-medium text-decoration-none'
                                                        >
                                                            {dept.departmentName}
                                                        </Link>
                                                        <span className='small text-muted'>
                                                            <strong>{dept.employeeCount}</strong> ({dept.percentage}%)
                                                        </span>
                                                    </div>
                                                    <div className='progress' style={{ height: '10px' }}>
                                                        <div
                                                            className='progress-bar'
                                                            role='progressbar'
                                                            style={{
                                                                width: `${dept.percentage}%`,
                                                                backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
                                                            }}
                                                            aria-valuenow={dept.percentage}
                                                            aria-valuemin='0'
                                                            aria-valuemax='100'
                                                        />
                                                    </div>
                                                </div>
                                            ))}

                                            {unassignedEmployees > 0 && (
                                                <div>
                                                    <div className='d-flex justify-content-between align-items-center mb-1'>
                                                        <span className='fw-medium text-secondary'>Unassigned</span>
                                                        <span className='small text-muted'>
                                                            <strong>{unassignedEmployees}</strong> (
                                                            {totalEmployees > 0
                                                                ? Math.round(((unassignedEmployees * 100) / totalEmployees) * 10) / 10
                                                                : 0}
                                                            %)
                                                        </span>
                                                    </div>
                                                    <div className='progress' style={{ height: '10px' }}>
                                                        <div
                                                            className='progress-bar bg-secondary'
                                                            role='progressbar'
                                                            style={{
                                                                width: `${totalEmployees > 0 ? (unassignedEmployees * 100) / totalEmployees : 0}%`,
                                                            }}
                                                            aria-valuenow={unassignedEmployees}
                                                            aria-valuemin='0'
                                                            aria-valuemax={totalEmployees}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Employee Statistics */}
                    <div className='row g-4'>
                        <div className='col-12 col-lg-6'>
                            <div className='card h-100 shadow-sm'>
                                <div className='card-header bg-white fw-semibold'>
                                    Employee Statistics
                                </div>
                                <div className='card-body'>
                                    <div className='mb-4'>
                                        <div className='d-flex justify-content-between align-items-center mb-1'>
                                            <span className='fw-medium'>Department Assignment Rate</span>
                                            <span className='badge bg-primary'>
                                                {analytics.assignmentRate}%
                                            </span>
                                        </div>
                                        <div className='progress' style={{ height: '12px' }}>
                                            <div
                                                className='progress-bar bg-success'
                                                role='progressbar'
                                                style={{ width: `${analytics.assignmentRate}%` }}
                                                aria-valuenow={analytics.assignmentRate}
                                                aria-valuemin='0'
                                                aria-valuemax='100'
                                            />
                                        </div>
                                        <div className='small text-muted mt-1'>
                                            {assignedEmployees} of {totalEmployees} employees assigned to a department
                                        </div>
                                    </div>

                                    <ul className='list-group list-group-flush'>
                                        <li className='list-group-item d-flex justify-content-between align-items-center px-0'>
                                            <span>Assigned Employees</span>
                                            <span className='badge bg-success rounded-pill'>{assignedEmployees}</span>
                                        </li>
                                        <li className='list-group-item d-flex justify-content-between align-items-center px-0'>
                                            <span>Unassigned Employees</span>
                                            <span className='badge bg-secondary rounded-pill'>{unassignedEmployees}</span>
                                        </li>
                                        <li className='list-group-item d-flex justify-content-between align-items-center px-0'>
                                            <span>Empty Departments</span>
                                            <span className='badge bg-warning text-dark rounded-pill'>
                                                {emptyDepartmentsCount}
                                            </span>
                                        </li>
                                        <li className='list-group-item d-flex justify-content-between align-items-center px-0'>
                                            <span>Smallest Department</span>
                                            <span className='text-muted small'>
                                                {analytics.smallestDepartment
                                                    ? `${analytics.smallestDepartment.departmentName} (${analytics.smallestDepartment.employeeCount})`
                                                    : 'N/A'}
                                            </span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div className='col-12 col-lg-6'>
                            <div className='card h-100 shadow-sm'>
                                <div className='card-header bg-white d-flex justify-content-between align-items-center'>
                                    <span className='fw-semibold'>Top Employee Email Domains</span>
                                    <Link to='/employees' className='btn btn-sm btn-outline-secondary'>
                                        View Employees
                                    </Link>
                                </div>
                                <div className='card-body'>
                                    {emailDomainStats.length === 0 ? (
                                        <p className='text-muted text-center my-4'>
                                            No employee email domain data available.
                                        </p>
                                    ) : (
                                        <div className='d-flex flex-column gap-3'>
                                            {emailDomainStats.map((stat) => (
                                                <div key={stat.domain}>
                                                    <div className='d-flex justify-content-between align-items-center mb-1'>
                                                        <span className='fw-medium'>@{stat.domain}</span>
                                                        <span className='small text-muted'>
                                                            <strong>{stat.employeeCount}</strong> ({stat.percentage}%)
                                                        </span>
                                                    </div>
                                                    <div className='progress' style={{ height: '8px' }}>
                                                        <div
                                                            className='progress-bar bg-info'
                                                            role='progressbar'
                                                            style={{ width: `${stat.percentage}%` }}
                                                            aria-valuenow={stat.percentage}
                                                            aria-valuemin='0'
                                                            aria-valuemax='100'
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            ) : null}
        </div>
    )
}

export default DashboardComponent
