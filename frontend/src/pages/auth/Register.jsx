import { useState } from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import {
    UserRound,
    Mail,
    Phone,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    AlertCircle,
    LoaderCircle,
    ShieldCheck,
    CarFront,
    Wrench,
    CheckCircle2
} from "lucide-react";

import {
    motion,
    AnimatePresence
} from "motion/react";

import useAuth from "../../hooks/useAuth";

import { getApiError } from "../../utils/apiError";

import { getDashboardPath } from "../../utils/roleRoutes";

import AuthLayout from "../../layouts/AuthLayout";

const roles = [
    {
        id: "CUSTOMER",
        title: "Customer",
        description: "Request roadside assistance",
        icon: CarFront
    },
    {
        id: "MECHANIC",
        title: "Mechanic",
        description: "Provide roadside services",
        icon: Wrench
    }
];

function getPasswordStrength(password) {

    if (!password) {
        return 0;
    }

    let score = 0;

    if (password.length >= 8) score++;

    if (password.length >= 12) score++;

    if (
        /[a-z]/.test(password) &&
        /[A-Z]/.test(password)
    ) score++;

    if (/[0-9]/.test(password)) score++;

    if (/[^A-Za-z0-9]/.test(password)) score++;

    return score;
}

function PasswordStrength({ password }) {

    const score = getPasswordStrength(password);

    const labels = [
        "Enter a password",
        "Weak",
        "Fair",
        "Good",
        "Strong",
        "Very strong"
    ];

    return (

        <div className="pa-strength">

            <div className="pa-strength-bars">

                {[1, 2, 3, 4, 5].map(level => (

                    <span
                        key={level}
                        className={
                            level <= score
                                ? `filled strength-${score}`
                                : ""
                        }
                    />

                ))}

            </div>

            <div className="pa-strength-label">

                <span>Password strength</span>

                <strong>{labels[score]}</strong>

            </div>

        </div>

    );
}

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

    function selectRole(role) {

        setForm(previous => ({
            ...previous,
            role
        }));

        setError("");
    }

    async function handleSubmit(event) {

        event.preventDefault();

        if (loading) {
            return;
        }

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

            setError(
                "Password must contain at least 8 characters."
            );

            return;
        }

        if (
            new TextEncoder()
                .encode(form.password).length > 72
        ) {

            setError(
                "Password exceeds the supported length."
            );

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
                getApiError(
                    error,
                    "Registration failed."
                )
            );

        } finally {

            setLoading(false);

        }
    }

    const passwordsMatch =
        form.confirmPassword.length > 0 &&
        form.password === form.confirmPassword;

    return (

        <AuthLayout
            mode="register"
            title="Create your account"
            subtitle="Choose your role and start your RescueLink journey."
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

                {/* ROLE SELECTION */}

                <div className="pa-field">

                    <label>
                        Choose account type
                    </label>

                    <div
                        className="pa-role-grid"
                        role="group"
                        aria-label="Account type"
                    >

                        {roles.map(role => {

                            const Icon = role.icon;

                            return (

                                <button
                                    key={role.id}
                                    type="button"
                                    disabled={loading}
                                    aria-pressed={
                                        form.role === role.id
                                    }
                                    className={
                                        form.role === role.id
                                            ? "pa-role active"
                                            : "pa-role"
                                    }
                                    onClick={() =>
                                        selectRole(role.id)
                                    }
                                >

                                    <Icon size={27} />

                                    <strong>
                                        {role.title}
                                    </strong>

                                    <small>
                                        {role.description}
                                    </small>

                                    {form.role === role.id && (

                                        <CheckCircle2
                                            size={17}
                                            className="pa-role-check"
                                        />

                                    )}

                                </button>

                            );
                        })}

                    </div>

                    {form.role === "MECHANIC" && (

                        <div className="pa-role-note">

                            <ShieldCheck size={18} />

                            Mechanic profiles require administrator
                            approval before accepting assistance requests.

                        </div>

                    )}

                </div>

                {/* FULL NAME */}

                <div className="pa-field">

                    <label htmlFor="fullName">
                        Full name
                    </label>

                    <div className="pa-input">

                        <UserRound size={20} />

                        <input
                            id="fullName"
                            name="fullName"
                            value={form.fullName}
                            onChange={handleChange}
                            placeholder="Enter your full name"
                            autoComplete="name"
                            minLength={2}
                            maxLength={100}
                            disabled={loading}
                            required
                        />

                    </div>

                </div>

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

                {/* PHONE */}

                <div className="pa-field">

                    <label htmlFor="phone">
                        Phone number
                    </label>

                    <div className="pa-input">

                        <Phone size={20} />

                        <input
                            id="phone"
                            name="phone"
                            type="tel"
                            value={form.phone}
                            onChange={handleChange}
                            placeholder="9876543210"
                            autoComplete="tel"
                            pattern="[+]?[0-9]{10,15}"
                            maxLength={16}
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
                            placeholder="Minimum 8 characters"
                            autoComplete="new-password"
                            minLength={8}
                            maxLength={72}
                            disabled={loading}
                            required
                        />

                        <button
                            type="button"
                            className="pa-password-toggle"
                            aria-label={
                                showPassword
                                    ? "Hide passwords"
                                    : "Show passwords"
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

                    <PasswordStrength
                        password={form.password}
                    />

                </div>

                {/* CONFIRM PASSWORD */}

                <div className="pa-field">

                    <label htmlFor="confirmPassword">
                        Confirm password
                    </label>

                    <div className="pa-input">

                        <LockKeyhole size={20} />

                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            value={form.confirmPassword}
                            onChange={handleChange}
                            placeholder="Re-enter password"
                            autoComplete="new-password"
                            maxLength={72}
                            disabled={loading}
                            required
                        />

                        {passwordsMatch && (

                            <CheckCircle2
                                size={20}
                                className="pa-match-icon"
                            />

                        )}

                    </div>

                    {form.confirmPassword && (

                        <small
                            className={
                                passwordsMatch
                                    ? "pa-password-match"
                                    : "pa-password-mismatch"
                            }
                        >

                            {passwordsMatch
                                ? "Passwords match"
                                : "Passwords do not match"}

                        </small>

                    )}

                </div>

                {/* SUBMIT */}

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

                            Creating account...
                        </>

                    ) : (

                        <>
                            Create account

                            <ArrowRight size={20} />
                        </>

                    )}

                </button>

            </form>

            <div className="pa-divider">

                <span />

                ALREADY REGISTERED?

                <span />

            </div>

            <Link
                to="/login"
                className="pa-secondary-button"
            >

                Sign in to your account

                <ArrowRight size={18} />

            </Link>

            <div className="pa-security-note">

                <ShieldCheck size={19} />

                <span>
                    Secure account creation and role-based access.
                </span>

            </div>

        </AuthLayout>

    );
}