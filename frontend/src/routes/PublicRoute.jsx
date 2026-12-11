import {
    Navigate,
    Outlet
} from "react-router-dom";

import useAuth from "../hooks/useAuth";

import {
    getDashboardPath
} from "../utils/roleRoutes";

export default function PublicRoute() {

    const {
        user,
        loading,
        isAuthenticated
    } = useAuth();

    if (loading) {
        return (
            <div className="page-loader">
                Loading RescueLink...
            </div>
        );
    }

    if (isAuthenticated) {
        return (
            <Navigate
                to={getDashboardPath(user.role)}
                replace
            />
        );
    }

    return <Outlet />;
}