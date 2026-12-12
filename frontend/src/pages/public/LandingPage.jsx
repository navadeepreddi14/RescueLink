import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, MotionConfig } from "motion/react";

import {
    ArrowRight,
    ArrowUpRight,
    ShieldCheck,
    MapPin,
    Navigation,
    MessageCircle,
    CarFront,
    Bike,
    Truck,
    BatteryCharging,
    Fuel,
    Wrench,
    CircleDot,
    Zap,
    Menu,
    X,
    ChevronRight
} from "lucide-react";

import ThemeToggle from "../../components/ui/ThemeToggle";

import "../../styles/premium/landing.css";

const vehicles = [
    { name: "Bike", icon: Bike },
    { name: "Scooter", icon: Bike },
    { name: "Car", icon: CarFront },
    { name: "SUV", icon: CarFront },
    { name: "Van", icon: Truck }
];

const services = [
    {
        number: "01",
        title: "Tyre puncture",
        description: "Get assistance for damaged or flat tyres.",
        icon: CircleDot
    },
    {
        number: "02",
        title: "Battery jumpstart",
        description: "Find help when your vehicle battery fails.",
        icon: BatteryCharging
    },
    {
        number: "03",
        title: "Fuel assistance",
        description: "Request assistance when you run out of fuel.",
        icon: Fuel
    },
    {
        number: "04",
        title: "Engine breakdown",
        description: "Connect with mechanics for engine problems.",
        icon: Wrench
    },
    {
        number: "05",
        title: "Vehicle towing",
        description: "Request towing for an immobilized vehicle.",
        icon: Truck
    },
    {
        number: "06",
        title: "Minor repairs",
        description: "Get assistance for unexpected vehicle issues.",
        icon: Zap
    }
];

const steps = [
    {
        icon: MapPin,
        title: "Share your location",
        description: "Select your vehicle, problem and breakdown location."
    },
    {
        icon: ShieldCheck,
        title: "Find a mechanic",
        description: "Discover eligible nearby mechanics and estimated costs."
    },
    {
        icon: Navigation,
        title: "Track your assistance",
        description: "Follow service progress and communicate in real time."
    }
];

const reveal = {
    initial: { opacity: 0, y: 25 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.5 }
};

export default function LandingPage() {

    const [selected, setSelected] = useState("Car");
    const [menuOpen, setMenuOpen] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);

    const SelectedIcon = vehicles.find(
        vehicle => vehicle.name === selected
    ).icon;

    return (
        <MotionConfig reducedMotion="user">

            <div className="premium-landing">

                <header className="pl-header">

                    <Link to="/" className="pl-logo">
                        <ShieldCheck size={30} />
                        <span>Rescue<b>Link</b></span>
                    </Link>

                    <nav className={
                        menuOpen
                            ? "pl-nav pl-nav-open"
                            : "pl-nav"
                    }>

                        <a href="#home"
                           onClick={() => setMenuOpen(false)}>
                            Home
                        </a>

                        <a href="#services"
                           onClick={() => setMenuOpen(false)}>
                            Services
                        </a>

                        <a href="#how-it-works"
                           onClick={() => setMenuOpen(false)}>
                            How it works
                        </a>

                        <Link to="/register"
                              onClick={() => setMenuOpen(false)}>
                            Become a mechanic
                        </Link>

                    </nav>

                    <div className="pl-header-actions">

                        <ThemeToggle />

                        <Link to="/login" className="pl-login">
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
                            onClick={() => setMenuOpen(!menuOpen)}
                        >
                            {menuOpen ? <X /> : <Menu />}
                        </button>

                    </div>

                </header>

                <main>

                    <section id="home" className="pl-hero">

                        <div className="pl-hero-glow" />

                        <motion.div
                            className="pl-hero-content"
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.7 }}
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

                        <motion.div
                            className="pl-visual"
                            initial={{ opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.9 }}
                        >

                            <div className="pl-visual-grid" />

                            <div className="pl-visual-label">
                                RESCUELINK / AUTOMOTIVE
                            </div>

                            {!imageFailed ? (

                                <img
                                    className="pl-hero-image"
                                    src="/images/vehicles/hero-car.webp"
                                    alt="Automotive roadside assistance"
                                    onError={() => setImageFailed(true)}
                                />

                            ) : (

                                <div className="pl-visual-fallback">
                                    <CarFront
                                        size={180}
                                        strokeWidth={0.65}
                                    />
                                    <span>AUTOMOTIVE EXPERIENCE</span>
                                </div>

                            )}

                            <div className="pl-visual-info">

                                <div className="pl-visual-icon">
                                    <ShieldCheck size={25} />
                                </div>

                                <div>
                                    <strong>Connected assistance</strong>
                                    <small>
                                        Discovery · Tracking · Communication
                                    </small>
                                </div>

                            </div>

                        </motion.div>

                    </section>

                    <section className="pl-vehicle-section">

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

                            {vehicles.map(vehicle => {

                                const Icon = vehicle.icon;

                                return (
                                    <button
                                        key={vehicle.name}
                                        type="button"
                                        aria-pressed={
                                            selected === vehicle.name
                                        }
                                        className={
                                            selected === vehicle.name
                                                ? "pl-vehicle active"
                                                : "pl-vehicle"
                                        }
                                        onClick={() =>
                                            setSelected(vehicle.name)
                                        }
                                    >
                                        <Icon size={34} />
                                        <strong>{vehicle.name}</strong>
                                    </button>
                                );
                            })}

                        </div>

                        <div className="pl-selection">
                            <SelectedIcon size={20} />
                            <span>{selected} selected</span>

                            <Link to="/login">
                                Continue to assistance
                                <ChevronRight size={18} />
                            </Link>
                        </div>

                    </section>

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
                                Discover roadside assistance
                                for common vehicle problems.
                            </p>

                        </motion.div>

                        <div className="pl-service-grid">

                            {services.map(service => {

                                const Icon = service.icon;

                                return (

                                    <motion.article
                                        key={service.number}
                                        className="pl-service-card"
                                        {...reveal}
                                    >

                                        <div className="pl-service-top">

                                            <div className="pl-service-icon">
                                                <Icon size={28} />
                                            </div>

                                            <span>{service.number}</span>

                                        </div>

                                        <h3>{service.title}</h3>

                                        <p>{service.description}</p>

                                        <Link to="/login">
                                            Request service
                                            <ArrowUpRight size={17} />
                                        </Link>

                                    </motion.article>

                                );
                            })}

                        </div>

                    </section>

                    <section
                        id="how-it-works"
                        className="pl-section pl-process"
                    >

                        <div className="pl-section-heading">

                            <span className="pl-kicker">
                                SIMPLE PROCESS
                            </span>

                            <h2>From breakdown to assistance.</h2>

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

                                        <span>STEP 0{index + 1}</span>

                                        <Icon size={34} />

                                        <h3>{step.title}</h3>

                                        <p>{step.description}</p>

                                    </motion.article>

                                );
                            })}

                        </div>

                    </section>

                    <section className="pl-cta">

                        <div>

                            <span className="pl-kicker">
                                GET CONNECTED
                            </span>

                            <h2>Ready for the road ahead?</h2>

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

                <footer className="pl-footer">

                    <Link to="/" className="pl-logo">
                        <ShieldCheck size={24} />
                        <span>Rescue<b>Link</b></span>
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