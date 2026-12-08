import { Link, NavLink } from 'react-router-dom'

const HeaderComponent = () => {
    return (
        <div>
            <header>
                <nav className='navbar navbar-expand navbar-dark bg-dark px-3'>
                    <div className='container'>
                        <Link className='navbar-brand' to='/'>Employee Management System</Link>
                        <div className='navbar-nav ms-auto flex-row gap-3'>
                            <NavLink className='nav-link' to='/employees'>Employees</NavLink>
                            <NavLink className='nav-link' to='/departments'>Departments</NavLink>
                        </div>
                    </div>
                </nav>
            </header>
        </div>
    )
}

export default HeaderComponent