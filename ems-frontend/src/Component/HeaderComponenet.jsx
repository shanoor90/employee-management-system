import { Link } from 'react-router-dom'

const HeaderComponent = () => {
    return (
        <div>
            <header>
                <nav className='navbar navbar-dark bg-dark px-3'>
                    <div className='container'>
                        <Link className='navbar-brand' to='/'>Employee Management System</Link>
                    </div>
                </nav>
            </header>
        </div>
    )
}

export default HeaderComponent