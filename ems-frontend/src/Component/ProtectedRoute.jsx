import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../Context/authContextInstance";

const ProtectedRoute = ({ allowedRoles, children }) => {
    const { isAuthenticated, user } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to='/login' replace />;
    }

    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
        return (
            <div className='container mt-5'>
                <div className='row justify-content-center'>
                    <div className='col-md-6'>
                        <div className='card border-danger shadow-sm'>
                            <div className='card-header bg-danger text-white fw-semibold'>
                                Access Denied (403)
                            </div>
                            <div className='card-body'>
                                <p className='mb-3'>
                                    Your current role (<strong>{user?.role}</strong>) does not have permission to view this page.
                                </p>
                                <Link to='/dashboard' className='btn btn-primary'>
                                    Back to Dashboard
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return children;
};

export default ProtectedRoute;
