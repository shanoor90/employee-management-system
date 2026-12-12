import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../Context/authContextInstance'

const ROLE_BADGE_MAP = {
    ADMIN: 'bg-danger',
    HR_MANAGER: 'bg-warning text-dark',
    EMPLOYEE: 'bg-info text-dark',
}

const HeaderComponent = () => {
    const { isAuthenticated, user, isAdmin, logout } = useAuth()
    const navigate = useNavigate()

    function handleLogout() {
        logout()
        navigate('/login', { replace: true })
    }

    const badgeClass = ROLE_BADGE_MAP[user?.role] ?? 'bg-secondary'

    return (
        <div>
            <header>
                <nav className='navbar navbar-expand navbar-dark bg-dark px-3'>
                    <div className='container'>
                        <Link className='navbar-brand' to={isAuthenticated ? '/dashboard' : '/login'}>
                            Employee Management System
                        </Link>
                        {isAuthenticated ? (
                            <div className='navbar-nav ms-auto flex-row align-items-center gap-3 flex-wrap'>
                                <NavLink className='nav-link' to='/dashboard'>Dashboard</NavLink>
                                <NavLink className='nav-link' to='/employees'>Employees</NavLink>
                                <NavLink className='nav-link' to='/departments'>Departments</NavLink>
                                {isAdmin && (
                                    <NavLink className='nav-link' to='/users'>Users</NavLink>
                                )}
                                <span className='navbar-text text-light small d-flex align-items-center gap-2 ms-2'>
                                    <span>{user?.fullName || user?.username}</span>
                                    <span className={`badge ${badgeClass}`}>{user?.role}</span>
                                </span>
                                <button
                                    type='button'
                                    className='btn btn-outline-light btn-sm'
                                    onClick={handleLogout}
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className='navbar-nav ms-auto flex-row gap-3'>
                                <NavLink className='nav-link' to='/login'>Login</NavLink>
                                <NavLink className='nav-link' to='/register'>Register</NavLink>
                            </div>
                        )}
                    </div>
                </nav>
            </header>
        </div>
    )
}

export default HeaderComponent
