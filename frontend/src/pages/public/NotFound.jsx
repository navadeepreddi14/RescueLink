import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getDashboardPath } from "../../utils/roleRoutes";

export default function NotFound() {

    const { user } = useAuth();

    return (
        <div className="message-page">

            <div className="message-card">

                <span className="error-code">404</span>

                <h1>Page not found</h1>

                <p>
                    The requested page does not exist.
                </p>

                <Link
                    className="primary-button"
                    to={user
                        ? getDashboardPath(user.role)
                        : "/login"}
                >
                    Go back
                </Link>

            </div>

        </div>
    );
}