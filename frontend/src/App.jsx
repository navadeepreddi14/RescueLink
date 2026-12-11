import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

import DashboardLayout from "./layouts/DashboardLayout";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import CustomerDashboard from "./pages/customer/CustomerDashboard";
import MechanicDashboard from "./pages/mechanic/MechanicDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";

import Unauthorized from "./pages/public/Unauthorized";
import NotFound from "./pages/public/NotFound";

import "./App.css";

export default function App() {

    return (

        <BrowserRouter>

            <AuthProvider>

                <Routes>

                    <Route
                        path="/"
                        element={<Navigate to="/login" replace />}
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
                                element={<CustomerDashboard />}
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
                                element={<MechanicDashboard />}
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
                                element={<AdminDashboard />}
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

            </AuthProvider>

        </BrowserRouter>
    );
}