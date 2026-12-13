import {
    useState,
    useEffect,
    useRef
} from "react";

import { Link } from "react-router-dom";

import {
    motion,
    MotionConfig
} from "motion/react";

import {
    ArrowRight,
    ArrowUpRight,
    ShieldCheck,
    MapPin,
    Navigation,
    MessageCircle,
    Menu,
    X,
    ChevronRight
} from "lucide-react";

import ThemeToggle from "../../components/ui/ThemeToggle";

import VehicleViewer from "../../components/vehicles/VehicleViewer";

import ServiceVisualCard from "../../components/landing/ServiceVisualCard";

import {
    vehicles,
    services
} from "../../data/landingData";

import "../../styles/premium/landing.css";
import "../../styles/premium/showroom.css";

const steps = [
    {
        icon: MapPin,
        title: "Share your location",
        description:
            "Select your vehicle, problem and breakdown location."
    },
    {
        icon: ShieldCheck,
        title: "Find a mechanic",
        description:
            "Discover eligible nearby mechanics and estimated costs."
    },
    {
        icon: Navigation,
        title: "Track your assistance",
        description:
            "Follow service progress and communicate in real time."
    }
];

const reveal = {
    initial: {
        opacity: 0,
        y: 25
    },
    whileInView: {
        opacity: 1,
        y: 0
    },
    viewport: {
        once: true,
        amount: 0.15
    },
    transition: {
        duration: 0.5
    }
};

export default function LandingPage() {

    const [selected, setSelected] =
        useState("CAR");

    const [menuOpen, setMenuOpen] =
        useState(false);

    const vehicle = vehicles.find(
        item => item.id === selected
    ) || vehicles[2];

    const SelectedIcon = vehicle.icon;

    const showroomRef = useRef(null);

    const [showroomVisible, setShowroomVisible] =
        useState(true);

    useEffect(() => {

        if (!showroomRef.current) {
            return;
        }

        const observer = new IntersectionObserver(
            entries => {

                setShowroomVisible(
                    entries[0].isIntersecting
                );
            },
            {
                rootMargin: "100px",
                threshold: 0
            }
        );

        observer.observe(showroomRef.current);

        return () => observer.disconnect();

    }, []);

    return (

        <MotionConfig reducedMotion="user">

            <div className="premium-landing">

                {/* NAVIGATION */}

                <header className="pl-header">

                    <Link to="/" className="pl-logo">

                        <ShieldCheck size={30} />

                        <span>
                            Rescue<b>Link</b>
                        </span>

                    </Link>

                    <nav
                        className={
                            menuOpen
                                ? "pl-nav pl-nav-open"
                                : "pl-nav"
                        }
                    >

                        <a
                            href="#home"
                            onClick={() => setMenuOpen(false)}
                        >
                            Home
                        </a>

                        <a
                            href="#vehicles"
                            onClick={() => setMenuOpen(false)}
                        >
                            Vehicles
                        </a>

                        <a
                            href="#services"
                            onClick={() => setMenuOpen(false)}
                        >
                            Services
                        </a>

                        <a
                            href="#how-it-works"
                            onClick={() => setMenuOpen(false)}
                        >
                            How it works
                        </a>

                        <Link
                            to="/register"
                            onClick={() => setMenuOpen(false)}
                        >
                            Become a mechanic
                        </Link>

                    </nav>

                    <div className="pl-header-actions">

                        <ThemeToggle />

                        <Link
                            to="/login"
                            className="pl-login"
                        >
                            Sign in
                        </Link>

                        <Link
                            to="/register"
                            className="pl-button pl-header-cta"
                        >

                            Get started

                            <ArrowUpRight size={17} />

                        </Link>

                        <button
                            type="button"
                            className="pl-menu-button"
                            aria-label="Toggle navigation"
                            aria-expanded={menuOpen}
                            onClick={() =>
                                setMenuOpen(value => !value)
                            }
                        >

                            {menuOpen ? <X /> : <Menu />}

                        </button>

                    </div>

                </header>

                <main>

                    {/* HERO */}

                    <section
                        id="home"
                        className="pl-hero"
                    >

                        <div className="pl-hero-glow" />

                        <motion.div
                            className="pl-hero-content"
                            initial={{
                                opacity: 0,
                                x: -30
                            }}
                            animate={{
                                opacity: 1,
                                x: 0
                            }}
                            transition={{
                                duration: 0.7
                            }}
                        >

                            <div className="pl-tag">

                                <span />

                                SMART ROADSIDE ASSISTANCE

                            </div>

                            <h1>

                                Your journey.

                                <br />

                                Our <em>priority.</em>

                            </h1>

                            <p>

                                Unexpected breakdown? Connect with
                                nearby mechanics, discover estimated
                                service costs and track assistance
                                from one intelligent platform.

                            </p>

                            <div className="pl-hero-actions">

                                <Link
                                    to="/login"
                                    className="pl-button"
                                >

                                    Request assistance

                                    <ArrowRight size={20} />

                                </Link>

                                <a
                                    href="#services"
                                    className="pl-outline-button"
                                >
                                    Explore services
                                </a>

                            </div>

                            <div className="pl-trust">

                                <span>

                                    <ShieldCheck size={18} />

                                    Mechanic verification

                                </span>

                                <span>

                                    <Navigation size={18} />

                                    Live tracking

                                </span>

                                <span>

                                    <MessageCircle size={18} />

                                    Real-time chat

                                </span>

                            </div>

                        </motion.div>

                        {/* INTERACTIVE VEHICLE SHOWROOM */}

                        <motion.div
                            className="pl-visual"
                            ref={showroomRef}
                            initial={{
                                opacity: 0,
                                scale: 0.94
                            }}
                            animate={{
                                opacity: 1,
                                scale: 1
                            }}
                            transition={{
                                duration: 0.9
                            }}
                        >

                            {
                                showroomVisible ? (
                                    <VehicleViewer
                                key={vehicle.id}
                                modelPath={vehicle.model}
                                imagePath={vehicle.image}
                                title={vehicle.title}
                                description={vehicle.description}
                                icon={vehicle.icon}
                            />
                                ) : (
                                    <div
                                        className="showroom-sleep"
                                        style={{
                                            minHeight: 370,
                                            display: "grid",
                                            placeItems: "center",
                                            borderRadius: 26,
                                            background: "#0f172a",
                                            color: "white"
                                        }}
                                    >
                                        <div style={{
                                            textAlign: "center"
                                        }}>
                                            <SelectedIcon size={64} />
                                            <h3>{vehicle.title}</h3>
                                            <p>3D showroom paused</p>
                                        </div>
                                    </div>
                                )
                            }

                            <div className="showroom-switcher">

                                {vehicles.map(item => {

                                    const Icon = item.icon;

                                    return (

                                        <button
                                            key={item.id}
                                            type="button"
                                            aria-pressed={
                                                selected === item.id
                                            }
                                            className={
                                                selected === item.id
                                                    ? "showroom-option active"
                                                    : "showroom-option"
                                            }
                                            onClick={() =>
                                                setSelected(item.id)
                                            }
                                        >

                                            <Icon size={22} />

                                            <span>{item.name}</span>

                                        </button>

                                    );
                                })}

                            </div>

                        </motion.div>

                    </section>

                    {/* VEHICLE CATEGORIES */}

                    <section
                        id="vehicles"
                        className="pl-vehicle-section"
                    >

                        <div className="pl-vehicle-heading">

                            <span className="pl-kicker">
                                YOUR VEHICLE
                            </span>

                            <h2>What are you driving?</h2>

                            <p>
                                Assistance for five vehicle categories.
                            </p>

                        </div>

                        <div className="pl-vehicle-options">

                            {vehicles.map(item => {

                                const Icon = item.icon;

                                return (

                                    <button
                                        key={item.id}
                                        type="button"
                                        aria-pressed={
                                            selected === item.id
                                        }
                                        className={
                                            selected === item.id
                                                ? "pl-vehicle active"
                                                : "pl-vehicle"
                                        }
                                        onClick={() =>
                                            setSelected(item.id)
                                        }
                                    >

                                        <Icon size={34} />

                                        <strong>{item.name}</strong>

                                    </button>

                                );
                            })}

                        </div>

                        <div className="pl-selection">

                            <SelectedIcon size={20} />

                            <span>{vehicle.name} selected</span>

                            <a href="#home">
                                View selected vehicle
                                <ChevronRight size={18} />
                            </a>

                            <Link to="/login">

                                Continue to assistance

                                <ChevronRight size={18} />

                            </Link>

                        </div>

                    </section>

                    {/* SIX SERVICE VISUALS */}

                    <section
                        id="services"
                        className="pl-section"
                    >

                        <motion.div
                            className="pl-section-heading"
                            {...reveal}
                        >

                            <span className="pl-kicker">
                                OUR SERVICES
                            </span>

                            <h2>

                                Every breakdown.

                                <br />

                                A way forward.

                            </h2>

                            <p>

                                Explore roadside assistance services
                                and available repair demonstrations.

                            </p>

                        </motion.div>

                        <div className="service-visual-grid">

                            {services.map(service => (

                                <ServiceVisualCard
                                    key={service.id}
                                    service={service}
                                />

                            ))}

                        </div>

                    </section>

                    {/* HOW IT WORKS */}

                    <section
                        id="how-it-works"
                        className="pl-section pl-process"
                    >

                        <div className="pl-section-heading">

                            <span className="pl-kicker">
                                SIMPLE PROCESS
                            </span>

                            <h2>
                                From breakdown to assistance.
                            </h2>

                        </div>

                        <div className="pl-process-grid">

                            {steps.map((step, index) => {

                                const Icon = step.icon;

                                return (

                                    <motion.article
                                        key={step.title}
                                        className="pl-process-card"
                                        {...reveal}
                                    >

                                        <span>
                                            STEP 0{index + 1}
                                        </span>

                                        <Icon size={34} />

                                        <h3>{step.title}</h3>

                                        <p>{step.description}</p>

                                    </motion.article>

                                );
                            })}

                        </div>

                    </section>

                    {/* CALL TO ACTION */}

                    <section className="pl-cta">

                        <div>

                            <span className="pl-kicker">
                                GET CONNECTED
                            </span>

                            <h2>
                                Ready for the road ahead?
                            </h2>

                            <p>

                                Join RescueLink as a customer
                                or roadside assistance provider.

                            </p>

                        </div>

                        <Link
                            to="/register"
                            className="pl-button"
                        >

                            Create your account

                            <ArrowRight size={20} />

                        </Link>

                    </section>

                </main>

                {/* FOOTER */}

                <footer className="pl-footer">

                    <Link to="/" className="pl-logo">

                        <ShieldCheck size={24} />

                        <span>
                            Rescue<b>Link</b>
                        </span>

                    </Link>

                    <p>

                        Educational portfolio project.
                        Not an emergency response service.

                    </p>

                    <span>RescueLink V2.0</span>

                </footer>

            </div>

        </MotionConfig>
    );
}