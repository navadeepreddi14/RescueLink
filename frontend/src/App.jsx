import { lazy, Suspense } from "react";

import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

import "./App.css";
import "./styles/premium/loading.css";

// Public pages

const LandingPage = lazy(
    () => import("./pages/public/LandingPage")
);

const Login = lazy(
    () => import("./pages/auth/Login")
);

const Register = lazy(
    () => import("./pages/auth/Register")
);

const Unauthorized = lazy(
    () => import("./pages/public/Unauthorized")
);

const NotFound = lazy(
    () => import("./pages/public/NotFound")
);

// Dashboard layout

const DashboardLayout = lazy(
    () => import("./layouts/DashboardLayout")
);

// Role-specific dashboards

const CustomerDashboard = lazy(
    () => import("./pages/customer/CustomerDashboard")
);

const MechanicDashboard = lazy(
    () => import("./pages/mechanic/MechanicDashboard")
);

const AdminDashboard = lazy(
    () => import("./pages/admin/AdminDashboard")
);

function PageLoader() {

    return (

        <div
            className="rl-page-loader"
            role="status"
            aria-live="polite"
        >

            <div className="rl-loader-content">

                <div className="rl-loader-logo">
                    R
                </div>

                <div
                    className="rl-loader-spinner"
                    aria-hidden="true"
                />

                <h2>RescueLink</h2>

                <p>Preparing your experience...</p>

            </div>

        </div>

    );
}

function LazyPage({ children }) {

    return (

        <Suspense fallback={<PageLoader />}>

            {children}

        </Suspense>

    );
}

export default function App() {

    return (

        <BrowserRouter>

            <AuthProvider>

                <Suspense fallback={<PageLoader />}>

                    <Routes>

                        <Route
                            path="/"
                            element={<LandingPage />}
                        />

                        <Route element={<PublicRoute />}>

                            <Route
                                path="/login"
                                element={<Login />}
                            />

                            <Route
                                path="/register"
                                element={<Register />}
                            />

                        </Route>

                        <Route
                            element={
                                <ProtectedRoute
                                    allowedRoles={["CUSTOMER"]}
                                />
                            }
                        >

                            <Route element={<DashboardLayout />}>

                                <Route
                                    path="/customer/dashboard"
                                    element={
                                        <LazyPage>
                                            <CustomerDashboard />
                                        </LazyPage>
                                    }
                                />

                            </Route>

                        </Route>

                        <Route
                            element={
                                <ProtectedRoute
                                    allowedRoles={["MECHANIC"]}
                                />
                            }
                        >

                            <Route element={<DashboardLayout />}>

                                <Route
                                    path="/mechanic/dashboard"
                                    element={
                                        <LazyPage>
                                            <MechanicDashboard />
                                        </LazyPage>
                                    }
                                />

                            </Route>

                        </Route>

                        <Route
                            element={
                                <ProtectedRoute
                                    allowedRoles={["ADMIN"]}
                                />
                            }
                        >

                            <Route element={<DashboardLayout />}>

                                <Route
                                    path="/admin/dashboard"
                                    element={
                                        <LazyPage>
                                            <AdminDashboard />
                                        </LazyPage>
                                    }
                                />

                            </Route>

                        </Route>

                        <Route
                            path="/unauthorized"
                            element={<Unauthorized />}
                        />

                        <Route
                            path="*"
                            element={<NotFound />}
                        />

                    </Routes>

                </Suspense>

            </AuthProvider>

        </BrowserRouter>

    );
}