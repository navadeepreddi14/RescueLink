import { useState } from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    AlertCircle,
    LoaderCircle,
    ShieldCheck
} from "lucide-react";

import {
    motion,
    AnimatePresence
} from "motion/react";

import useAuth from "../../hooks/useAuth";

import { getApiError } from "../../utils/apiError";

import { getDashboardPath } from "../../utils/roleRoutes";

import AuthLayout from "../../layouts/AuthLayout";

export default function Login() {

    const navigate = useNavigate();

    const { login } = useAuth();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);

    const [showPassword, setShowPassword] =
        useState(false);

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

        if (loading) {
            return;
        }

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

            setError(
                getApiError(error, "Login failed.")
            );

        } finally {

            setLoading(false);

        }
    }

    return (

        <AuthLayout
            mode="login"
            title="Sign in to RescueLink"
            subtitle="Enter your credentials to access your account."
        >

            <AnimatePresence>

                {error && (

                    <motion.div
                        className="pa-error"
                        role="alert"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                    >

                        <AlertCircle size={20} />

                        <span>{error}</span>

                    </motion.div>

                )}

            </AnimatePresence>

            <form
                className="pa-form"
                onSubmit={handleSubmit}
                aria-busy={loading}
            >

                {/* EMAIL */}

                <div className="pa-field">

                    <label htmlFor="email">
                        Email address
                    </label>

                    <div className="pa-input">

                        <Mail size={20} />

                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            autoComplete="email"
                            maxLength={150}
                            disabled={loading}
                            required
                        />

                    </div>

                </div>

                {/* PASSWORD */}

                <div className="pa-field">

                    <label htmlFor="password">
                        Password
                    </label>

                    <div className="pa-input">

                        <LockKeyhole size={20} />

                        <input
                            id="password"
                            name="password"
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            maxLength={72}
                            disabled={loading}
                            required
                        />

                        <button
                            type="button"
                            className="pa-password-toggle"
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            onClick={() =>
                                setShowPassword(value => !value)
                            }
                        >

                            {showPassword
                                ? <EyeOff size={20} />
                                : <Eye size={20} />}

                        </button>

                    </div>

                </div>

                <button
                    className="pa-submit"
                    type="submit"
                    disabled={loading}
                >

                    {loading ? (

                        <>
                            <LoaderCircle
                                size={21}
                                className="pa-spinner"
                            />

                            Signing in...
                        </>

                    ) : (

                        <>
                            Sign in

                            <ArrowRight size={20} />
                        </>

                    )}

                </button>

            </form>

            <div className="pa-divider">

                <span />

                NEW TO RESCUELINK?

                <span />

            </div>

            <Link
                to="/register"
                className="pa-secondary-button"
            >

                Create your account

                <ArrowRight size={18} />

            </Link>

            <div className="pa-security-note">

                <ShieldCheck size={19} />

                <span>
                    Secure authentication and role-based access.
                </span>

            </div>

        </AuthLayout>

    );
}