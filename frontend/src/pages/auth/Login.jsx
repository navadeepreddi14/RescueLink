import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getApiError } from "../../utils/apiError";
import { getDashboardPath } from "../../utils/roleRoutes";

export default function Login() {

    const navigate = useNavigate();
    const { login } = useAuth();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));

        setError("");
    }

    async function handleSubmit(event) {

        event.preventDefault();

        setLoading(true);
        setError("");

        try {

            const user = await login({
                email: form.email.trim(),
                password: form.password
            });

            navigate(
                getDashboardPath(user.role),
                { replace: true }
            );

        } catch (error) {

            setError(getApiError(error, "Login failed."));

        } finally {

            setLoading(false);
        }
    }

    return (
        <div className="auth-page">

            <section className="auth-banner">

                <div className="brand">
                    Rescue<span>Link</span>
                </div>

                <div className="banner-content">
                    <span className="eyebrow">
                        ROADSIDE ASSISTANCE PLATFORM
                    </span>

                    <h1>
                        Never stranded.
                        <br />
                        Always connected.
                    </h1>

                    <p>
                        Connecting customers with nearby
                        mechanics through a secure,
                        real-time assistance platform.
                    </p>

                    <div className="feature-list">
                        <div>01 — Nearby mechanic discovery</div>
                        <div>02 — Real-time assistance tracking</div>
                        <div>03 — Secure communication</div>
                    </div>
                </div>

                <small>
                    RescueLink — Educational Portfolio Project
                </small>

            </section>

            <section className="auth-panel">

                <div className="auth-card">

                    <span className="eyebrow">
                        WELCOME BACK
                    </span>

                    <h2>Sign in</h2>

                    <p className="muted">
                        Access your RescueLink account.
                    </p>

                    {error && (
                        <div className="error-message" role="alert">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="form-group">
                            <label htmlFor="email">
                                Email address
                            </label>

                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                autoComplete="email"
                                maxLength={150}
                                required
                            />
                        </div>

                        <div className="form-group">

                            <label htmlFor="password">
                                Password
                            </label>

                            <div className="password-field">

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    maxLength={72}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>

                            </div>

                        </div>

                        <button
                            className="primary-button"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign in"}
                        </button>

                    </form>

                    <p className="auth-footer">
                        Don't have an account?{" "}
                        <Link to="/register">
                            Create account
                        </Link>
                    </p>

                </div>

            </section>

        </div>
    );
}