import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getDashboardPath } from "../../utils/roleRoutes";

export default function Unauthorized() {

    const { user } = useAuth();

    return (
        <div className="message-page">

            <div className="message-card">

                <span className="error-code">403</span>

                <h1>Access denied</h1>

                <p>
                    Your account does not have permission
                    to access this page.
                </p>

                <Link
                    className="primary-button"
                    to={user
                        ? getDashboardPath(user.role)
                        : "/login"}
                >
                    {user ? "Return to dashboard" : "Sign in"}
                </Link>

            </div>

        </div>
    );
}