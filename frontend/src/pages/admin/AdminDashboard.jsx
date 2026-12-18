import AdminAnalytics from "../../components/charts/AdminAnalytics";
import DashboardStats from "../../components/ui/DashboardStats";
import { useEffect, useState } from "react";

import useAuth from "../../hooks/useAuth";

import {
    getAdminDashboard
} from "../../services/adminService";

import AdminUserManagement from "./AdminUserManagement";
import AdminMechanicApprovals from "./AdminMechanicApprovals";

import "../../styles/MechanicProfile.css";
import "../../styles/AdminDashboard.css";

export default function AdminDashboard() {

    const { user } = useAuth();

    const [tab, setTab] = useState("overview");

        useEffect(() => {

            function changeTab(event) {

                const allowed = [
                    "overview",
                    "customers",
                    "mechanics",
                    "approvals"
                ];

                if (allowed.includes(event.detail)) {
                    setTab(event.detail);
                }
            }

            window.addEventListener(
                "rescuelink:admin-tab",
                changeTab
            );

            return () => window.removeEventListener(
                "rescuelink:admin-tab",
                changeTab
            );

        }, []);

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadDashboard() {

        setLoading(true);
        setError("");

        try {

            const data = await getAdminDashboard();

            setStats(data);

        } catch (error) {

            setError(
                error.response?.data?.message
                || error.message
                || "Unable to load dashboard."
            );

        } finally {

            setLoading(false);
        }
    }

    useEffect(() => {

        const initialLoad = window.setTimeout(loadDashboard, 0);
        return () => window.clearTimeout(initialLoad);

    }, [tab]);

    const cards = [

        ["Total Customers", stats?.totalCustomers],
        ["Total Mechanics", stats?.totalMechanics],
        ["Total Accounts", stats?.totalUsers],
        ["Active Accounts", stats?.activeAccounts],
        ["Suspended Accounts", stats?.suspendedAccounts],
        ["Disabled Accounts", stats?.disabledAccounts],

        ["Pending Mechanics", stats?.pendingMechanics],
        ["Approved Mechanics", stats?.approvedMechanics],
        ["Available Mechanics", stats?.availableMechanics],
        ["Busy Mechanics", stats?.busyMechanics],

        ["Total Requests", stats?.totalRequests],
        ["Searching Requests", stats?.searchingRequests],
        ["Assigned Requests", stats?.assignedRequests],
        ["Completed Requests", stats?.completedRequests],
        ["Cancelled Requests", stats?.cancelledRequests],
        ["Expired Requests", stats?.expiredRequests],

        ["Total Assignments", stats?.totalAssignments],
        ["Active Assignments", stats?.activeAssignments],
        ["Completed Assignments", stats?.completedAssignments],
        ["Total Reviews", stats?.totalReviews]

    ];

    return (

        <div className="rl-dashboard admin-dashboard">




            <header className="rl-hero" id="overview">

                <div>

                    <span className="rl-eyebrow">
                        RESCUELINK ADMINISTRATOR
                    </span>

                    <h1>Welcome, {user?.fullName}</h1>

                    <p>
                        Manage accounts, verify mechanics
                        and monitor roadside assistance operations.
                    </p>

                </div>

                <button
                    className="rl-button rl-secondary"
                    disabled={loading}
                    onClick={loadDashboard}
                >
                    Refresh Statistics
                </button>

            </header>

            <nav className="admin-tabs">

                {[
                    ["overview", "Overview"],
                    ["customers", "Customers"],
                    ["mechanics", "Mechanics"],
                    ["approvals", "Mechanic Approvals"]
                ].map(([key, label]) => (

                    <button
                        key={key}
                        className={
                            tab === key ? "selected" : ""
                        }
                        onClick={() => setTab(key)}
                    >
                        {label}
                    </button>

                ))}

            </nav>

            {error && (
                <div className="rl-error">{error}</div>
            )}

            {tab === "overview" && (

                <section className="rl-panel">

                    <h2>Platform Overview</h2>

                    <p className="rl-muted">
                        Statistics from the RescueLink database.
                    </p>

                    {loading && <p>Loading statistics...</p>}

                    <DashboardStats
            items={cards.map(([label, value]) => ({
                label,
                value: error || loading ? "--" : value,
                source: "Database"
            }))}
        />

        {!loading && !error && stats && (
            <AdminAnalytics stats={stats} />
        )}

                </section>

            )}

            {tab === "customers" && (

                <AdminUserManagement
                    key="customers"
                    role="CUSTOMER"
                    onChanged={loadDashboard}
                />

            )}

            {tab === "mechanics" && (

                <AdminUserManagement
                    key="mechanics"
                    role="MECHANIC"
                    onChanged={loadDashboard}
                />

            )}

            {tab === "approvals" && (

                <AdminMechanicApprovals />

            )}

        </div>

    );
}