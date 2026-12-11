import {
    Navigate,
    Outlet,
    useLocation
} from "react-router-dom";

import useAuth from "../hooks/useAuth";

export default function ProtectedRoute({
    allowedRoles
}) {

    const {
        user,
        loading,
        isAuthenticated
    } = useAuth();

    const location = useLocation();

    if (loading) {
        return (
            <div className="page-loader">
                Checking authentication...
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                state={{ from: location.pathname }}
                replace
            />
        );
    }

    if (
        allowedRoles &&
        !allowedRoles.includes(user.role)
    ) {
        return (
            <Navigate
                to="/unauthorized"
                replace
            />
        );
    }

    return <Outlet />;
}