import { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";

import {
    ShieldCheck,
    LayoutDashboard,
    CarFront,
    Wrench,
    MapPin,
    History,
    Users,
    UserRound,
    ChevronDown,
    PanelLeftClose,
    PanelLeftOpen,
    Menu,
    X,
    LogOut,
    Activity,
    ClipboardCheck,
    Navigation
} from "lucide-react";

import useAuth from "../hooks/useAuth";
import ThemeToggle from "../components/ui/ThemeToggle";

import "../styles/premium/dashboard-premium.css";

const navigation = {

    CUSTOMER: [
        ["Overview", "overview", LayoutDashboard],
        ["Roadside Assistance", "assistance", CarFront],
        ["Active Service", "active-service", Navigation],
        ["Request History", "request-history", History]
    ],

    MECHANIC: [
        ["Overview", "overview", LayoutDashboard],
        ["Professional Profile", "professional-profile", UserRound],
        ["Availability", "availability", Activity],
        ["Service Location", "service-location", MapPin],
        ["Incoming Requests", "incoming-requests", Wrench],
        ["Service History", "service-history", History]
    ],

    ADMIN: [
        ["Overview", "overview", LayoutDashboard],
        ["Customers", "customers", Users],
        ["Mechanics", "mechanics", Wrench],
        ["Mechanic Approvals", "approvals", ClipboardCheck]
    ]
};

export default function DashboardLayout() {

    const { user, logout } = useAuth();

    const navigate = useNavigate();

    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [active, setActive] = useState("overview");
    const [notice, setNotice] = useState("");

    const role = user?.role || "CUSTOMER";

    const roleName =
        role.charAt(0) + role.slice(1).toLowerCase();

    const initials = (user?.fullName || "User")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(name => name.charAt(0).toUpperCase())
        .join("");

    useEffect(() => {

        function closeOnEscape(event) {

            if (event.key === "Escape") {
                setMobileOpen(false);
                setProfileOpen(false);
            }
        }

        window.addEventListener("keydown", closeOnEscape);

        return () =>
            window.removeEventListener("keydown", closeOnEscape);

    }, []);

    useEffect(() => {

        if (!notice) return;

        const timer = setTimeout(
            () => setNotice(""),
            3500
        );

        return () => clearTimeout(timer);

    }, [notice]);

    function handleLogout() {

        logout();

        navigate("/login", {
            replace: true
        });
    }

    function openSection(section) {

        setMobileOpen(false);
        setProfileOpen(false);

        if (role === "ADMIN") {

            window.dispatchEvent(
                new CustomEvent("rescuelink:admin-tab", {
                    detail: section
                })
            );

            setActive(section);

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

            return;
        }

        const target = document.getElementById(section);

        if (target) {

            setActive(section);

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        } else {

            setNotice(
                "This section is not available in your current service state."
            );
        }
    }

    return (

        <div
            className={
                `pd-shell ${collapsed ? "pd-collapsed" : ""}`
            }
        >

            {mobileOpen && (

                <button
                    className="pd-overlay"
                    aria-label="Close navigation"
                    onClick={() => setMobileOpen(false)}
                />

            )}

            <aside
                className={
                    `pd-sidebar ${mobileOpen ? "pd-mobile-open" : ""}`
                }
            >

                <Link to="/" className="pd-brand">

                    <div className="pd-logo">
                        <ShieldCheck size={25} />
                    </div>

                    <div className="pd-hide-collapsed">

                        <strong>
                            Rescue<span>Link</span>
                        </strong>

                        <small>ROADSIDE ASSISTANCE</small>

                    </div>

                </Link>

                <button
                    className="pd-mobile-close"
                    aria-label="Close navigation"
                    onClick={() => setMobileOpen(false)}
                >
                    <X size={22} />
                </button>

                <div className="pd-portal pd-hide-collapsed">

                    <Activity size={16} />

                    {roleName} workspace

                </div>

                <nav
                    className="pd-navigation"
                    aria-label="Dashboard navigation"
                >

                    <small className="pd-nav-label pd-hide-collapsed">
                        WORKSPACE
                    </small>

                    {navigation[role]?.map(([label, id, Icon]) => (

                        <button
                            key={id}
                            title={label}
                            aria-label={label}
                            aria-current={
                                active === id ? "location" : undefined
                            }
                            className={
                                `pd-nav-item ${active === id ? "active" : ""}`
                            }
                            onClick={() => openSection(id)}
                        >

                            <Icon size={20} />

                            <span className="pd-hide-collapsed">
                                {label}
                            </span>

                        </button>

                    ))}

                </nav>

                <div className="pd-sidebar-bottom">

                    <div className="pd-side-info pd-hide-collapsed">

                        <ShieldCheck size={24} />

                        <strong>RescueLink V2.0</strong>

                        <p>
                            Connected roadside assistance platform.
                        </p>

                    </div>

                    <button
                        className="pd-nav-item pd-logout"
                        title="Sign out"
                        aria-label="Sign out"
                        onClick={handleLogout}
                    >

                        <LogOut size={20} />

                        <span className="pd-hide-collapsed">
                            Sign out
                        </span>

                    </button>

                </div>

            </aside>

            <div className="pd-workspace">

                <header className="pd-topbar">

                    <div className="pd-topbar-left">

                        <button
                            className="pd-icon-button pd-desktop-toggle"
                            aria-label="Toggle sidebar"
                            aria-expanded={!collapsed}
                            onClick={() => setCollapsed(value => !value)}
                        >

                            {collapsed
                                ? <PanelLeftOpen size={22} />
                                : <PanelLeftClose size={22} />}

                        </button>

                        <button
                            className="pd-icon-button pd-mobile-toggle"
                            aria-label="Open navigation"
                            onClick={() => setMobileOpen(true)}
                        >
                            <Menu size={23} />
                        </button>

                        <div className="pd-breadcrumb">

                            <small>RescueLink / Workspace</small>

                            <strong>{roleName} Dashboard</strong>

                        </div>

                    </div>

                    <div className="pd-topbar-right">

                        <ThemeToggle />

                        <div className="pd-profile-wrapper">

                            <button
                                className="pd-profile-button"
                                aria-expanded={profileOpen}
                                aria-label="Account details"
                                onClick={() => setProfileOpen(value => !value)}
                            >

                                <div className="pd-avatar">
                                    {initials}
                                </div>

                                <div className="pd-profile-name">

                                    <strong>{user?.fullName}</strong>

                                    <small>{roleName}</small>

                                </div>

                                <ChevronDown size={16} />

                            </button>

                            {profileOpen && (

                                <div className="pd-profile-menu">

                                    <strong>{user?.fullName}</strong>

                                    <p>{user?.email}</p>

                                    <span>{roleName} account</span>

                                    <hr />

                                    <button onClick={handleLogout}>

                                        <LogOut size={17} />

                                        Sign out

                                    </button>

                                </div>

                            )}

                        </div>

                    </div>

                </header>

                <main className="pd-content">

                    {notice && (

                        <div className="pd-toast" role="status">
                            {notice}
                        </div>

                    )}

                    <Outlet />

                </main>

                <footer className="pd-footer">

                    <span>RescueLink V2.0</span>

                    <span>
                        Educational demonstration.
                        Not an emergency response service.
                    </span>

                </footer>

            </div>

        </div>

    );
}