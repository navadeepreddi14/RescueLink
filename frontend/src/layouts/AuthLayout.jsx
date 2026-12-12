import { Link } from "react-router-dom";
import { motion } from "motion/react";

import {
    ShieldCheck,
    ArrowLeft,
    Navigation,
    MessageCircle,
    Wrench,
    CarFront,
    LockKeyhole
} from "lucide-react";

import ThemeToggle from "../components/ui/ThemeToggle";
import VehicleViewer from "../components/vehicles/VehicleViewer";

import "../styles/premium/auth-premium.css";

const features = [
    {
        icon: Navigation,
        title: "Live tracking",
        description: "Follow your assistance journey."
    },
    {
        icon: Wrench,
        title: "Mechanic discovery",
        description: "Connect with eligible nearby mechanics."
    },
    {
        icon: MessageCircle,
        title: "Real-time communication",
        description: "Stay connected during your service."
    }
];

export default function AuthLayout({
    children,
    mode = "login",
    title,
    subtitle
}) {

    const isRegister = mode === "register";

    return (

        <div className={`pa-page pa-${mode}`}>

            <header className="pa-header">

                <Link to="/" className="pa-brand">

                    <div className="pa-brand-icon">
                        <ShieldCheck size={25} />
                    </div>

                    <span>
                        Rescue<b>Link</b>
                    </span>

                </Link>

                <div className="pa-header-actions">

                    <Link to="/" className="pa-back">

                        <ArrowLeft size={17} />

                        <span>Back to home</span>

                    </Link>

                    <ThemeToggle />

                </div>

            </header>

            <main className="pa-main">

                <motion.section
                    className="pa-showcase"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                >

                    <div className="pa-showcase-content">

                        <div className="pa-eyebrow">
                            <span />
                            INTELLIGENT ROADSIDE ASSISTANCE
                        </div>

                        <h1>

                            {isRegister
                                ? "A better journey"
                                : "Every journey"}

                            <br />

                            <em>
                                {isRegister
                                    ? "starts here."
                                    : "deserves support."}
                            </em>

                        </h1>

                        <p>

                            {isRegister
                                ? "Join a connected platform for customers and roadside assistance providers."
                                : "Your connected platform for mechanic discovery, roadside assistance and real-time service tracking."}

                        </p>

                    </div>

                    <div className="pa-vehicle">

                        <VehicleViewer
                            modelPath="/models/vehicles/car.glb"
                            imagePath="/images/vehicles/car.webp"
                            title="RescueLink Automotive"
                            icon={CarFront}
                        />

                    </div>

                    <div className="pa-features">

                        {features.map(feature => {

                            const Icon = feature.icon;

                            return (

                                <div
                                    className="pa-feature"
                                    key={feature.title}
                                >

                                    <div className="pa-feature-icon">
                                        <Icon size={21} />
                                    </div>

                                    <div>

                                        <strong>
                                            {feature.title}
                                        </strong>

                                        <small>
                                            {feature.description}
                                        </small>

                                    </div>

                                </div>

                            );
                        })}

                    </div>

                </motion.section>

                <motion.section
                    className="pa-form-section"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >

                    <div className="pa-card">

                        <div className="pa-card-icon">

                            <LockKeyhole size={27} />

                        </div>

                        <div className="pa-card-heading">

                            <span className="pa-kicker">

                                {isRegister
                                    ? "GET STARTED"
                                    : "WELCOME BACK"}

                            </span>

                            <h2>{title}</h2>

                            <p>{subtitle}</p>

                        </div>

                        {children}

                    </div>

                </motion.section>

            </main>

            <footer className="pa-footer">

                <span>
                    RescueLink V2.0
                </span>

                <span>
                    Educational portfolio project.
                    Not an emergency response service.
                </span>

            </footer>

        </div>

    );
}