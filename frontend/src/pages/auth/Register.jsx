import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getApiError } from "../../utils/apiError";
import { getDashboardPath } from "../../utils/roleRoutes";

export default function Register() {

    const navigate = useNavigate();
    const { register } = useAuth();

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        role: "CUSTOMER"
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

        setError("");

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (form.fullName.trim().length < 2) {
            setError("Please enter a valid full name.");
            return;
        }

        if (form.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (new TextEncoder().encode(form.password).length > 72) {
            setError("Password exceeds the supported length.");
            return;
        }

        setLoading(true);

        try {

            const user = await register({
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                password: form.password,
                role: form.role
            });

            navigate(
                getDashboardPath(user.role),
                { replace: true }
            );

        } catch (error) {

            setError(
                getApiError(error, "Registration failed.")
            );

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
                        JOIN RESCUELINK
                    </span>

                    <h1>
                        Help is closer
                        <br />
                        than you think.
                    </h1>

                    <p>
                        Join as a customer to request
                        assistance or as a mechanic
                        to provide roadside services.
                    </p>

                    <div className="feature-list">
                        <div>01 — Secure account creation</div>
                        <div>02 — Role-based platform access</div>
                        <div>03 — Mechanic verification workflow</div>
                    </div>

                </div>

                <small>
                    RescueLink — Educational Portfolio Project
                </small>

            </section>

            <section className="auth-panel">

                <div className="auth-card register-card">

                    <span className="eyebrow">
                        GET STARTED
                    </span>

                    <h2>Create account</h2>

                    <p className="muted">
                        Choose how you want to use RescueLink.
                    </p>

                    {error && (
                        <div className="error-message" role="alert">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="role-selector">

                            <button
                                type="button"
                                aria-pressed={form.role === "CUSTOMER"}
                                className={
                                    form.role === "CUSTOMER"
                                        ? "role-option selected"
                                        : "role-option"
                                }
                                onClick={() => setForm(previous => ({
                                    ...previous,
                                    role: "CUSTOMER"
                                }))}
                            >
                                <strong>Customer</strong>
                                <small>Request assistance</small>
                            </button>

                            <button
                                type="button"
                                aria-pressed={form.role === "MECHANIC"}
                                className={
                                    form.role === "MECHANIC"
                                        ? "role-option selected"
                                        : "role-option"
                                }
                                onClick={() => setForm(previous => ({
                                    ...previous,
                                    role: "MECHANIC"
                                }))}
                            >
                                <strong>Mechanic</strong>
                                <small>Provide assistance</small>
                            </button>

                        </div>

                        <div className="form-group">

                            <label htmlFor="fullName">
                                Full name
                            </label>

                            <input
                                id="fullName"
                                name="fullName"
                                value={form.fullName}
                                onChange={handleChange}
                                autoComplete="name"
                                placeholder="Enter your full name"
                                minLength={2}
                                maxLength={100}
                                required
                            />

                        </div>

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
                                autoComplete="email"
                                maxLength={150}
                                placeholder="you@example.com"
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label htmlFor="phone">
                                Phone number
                            </label>

                            <input
                                id="phone"
                                type="tel"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                autoComplete="tel"
                                pattern="[+]?[0-9]{10,15}"
                                placeholder="9876543210"
                                maxLength={16}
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
                                    autoComplete="new-password"
                                    minLength={8}
                                    maxLength={72}
                                    placeholder="Minimum 8 characters"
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

                        <div className="form-group">

                            <label htmlFor="confirmPassword">
                                Confirm password
                            </label>

                            <input
                                id="confirmPassword"
                                type={showPassword ? "text" : "password"}
                                name="confirmPassword"
                                value={form.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                maxLength={72}
                                placeholder="Re-enter password"
                                required
                            />

                        </div>

                        <button
                            className="primary-button"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Creating account..." : "Create account"}
                        </button>

                    </form>

                    <p className="auth-footer">
                        Already have an account?{" "}
                        <Link to="/login">Sign in</Link>
                    </p>

                </div>

            </section>

        </div>
    );
}