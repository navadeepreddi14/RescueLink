import { NavLink, Outlet, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { getDashboardPath } from "../utils/roleRoutes";

export default function DashboardLayout() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {

        logout();

        navigate("/login", {
            replace: true
        });
    }

    return (
        <div className="app-shell">

            <aside className="sidebar">

                <div className="brand">
                    Rescue<span>Link</span>
                </div>

                <div className="sidebar-role">
                    {user.role} PORTAL
                </div>

                <nav className="sidebar-nav">

                    <span className="nav-heading">
                        WORKSPACE
                    </span>

                    <NavLink
                        to={getDashboardPath(user.role)}
                        className={({ isActive }) =>
                            isActive ? "nav-link active" : "nav-link"
                        }
                    >
                        Dashboard
                    </NavLink>

                </nav>

                <div className="sidebar-bottom">

                    <div className="sidebar-profile">

                        <div className="avatar">
                            {user.fullName.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{user.fullName}</strong>
                            <small>{user.role}</small>
                        </div>

                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        Sign out
                    </button>

                </div>

            </aside>

            <div className="workspace">

                <header className="topbar">

                    <div>
                        <span className="muted">
                            RescueLink Workspace
                        </span>

                        <h3>Dashboard</h3>
                    </div>

                    <span className="status-pill">
                        Authenticated
                    </span>

                </header>

                <main className="workspace-content">
                    <Outlet />
                </main>

                <footer className="workspace-footer">
                    RescueLink — Educational demonstration.
                    Not an emergency response service.
                </footer>

            </div>

        </div>
    );
}