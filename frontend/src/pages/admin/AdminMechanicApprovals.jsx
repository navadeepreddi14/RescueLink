import { useEffect, useState } from "react";

import useAuth from "../../hooks/useAuth";

import {
    getPendingMechanics,
    approveMechanic,
    rejectMechanic
} from "../../services/adminService";

import "../../styles/MechanicProfile.css";

function errorMessage(error) {
    return error.response?.data?.message
        || error.message
        || "Something went wrong.";
}

export default function AdminDashboard() {

    const { user } = useAuth();

    const [mechanics, setMechanics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function loadMechanics() {

        setLoading(true);
        setError("");

        try {

            const data = await getPendingMechanics();

            setMechanics(data);

        } catch (error) {

            setError(errorMessage(error));

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const initialLoad = window.setTimeout(loadMechanics, 0);
        return () => window.clearTimeout(initialLoad);
    }, []);

    async function handleDecision(profileId, action) {

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this mechanic?`
        );

        if (!confirmed) {
            return;
        }

        setProcessingId(profileId);
        setError("");
        setSuccess("");

        try {

            const result = action === "approve"
                ? await approveMechanic(profileId)
                : await rejectMechanic(profileId);

            setMechanics(previous =>
                previous.filter(
                    mechanic => mechanic.id !== profileId
                )
            );

            setSuccess(
                `${result.businessName} has been ${result.verificationStatus.toLowerCase()}.`
            );

        } catch (error) {

            setError(errorMessage(error));

        } finally {
            setProcessingId(null);
        }
    }

    return (

        <div className="rl-dashboard">

            <header className="rl-hero">

                <div>

                    <span className="rl-eyebrow">
                        ADMINISTRATOR PORTAL
                    </span>

                    <h1>Welcome, {user?.fullName}</h1>

                    <p>
                        Review and verify roadside assistance
                        service providers.
                    </p>

                </div>

                <button
                    className="rl-button rl-secondary"
                    onClick={loadMechanics}
                    disabled={loading || processingId !== null}
                >
                    Refresh Requests
                </button>

            </header>

            {error && (
                <div className="rl-error">{error}</div>
            )}

            {success && (
                <div className="rl-success">{success}</div>
            )}

            <div className="rl-stat-grid">

                <div className="rl-stat">

                    <span>Pending Verification</span>

                    <strong>
                        {loading || error ? "—" : mechanics.length}
                    </strong>

                </div>

                <div className="rl-stat">

                    <span>Administrator Role</span>

                    <strong>ADMIN</strong>

                </div>

                <div className="rl-stat">

                    <span>Account Status</span>

                    <strong className="rl-status approved">
                        {user?.accountStatus}
                    </strong>

                </div>

            </div>

            <section className="rl-panel">

                <h2>Pending Mechanic Verification</h2>

                <p className="rl-muted">
                    Review mechanic details before granting
                    access to roadside assistance requests.
                </p>

                {loading ? (

                    <p>Loading verification requests...</p>

                ) : mechanics.length === 0 ? (

                    <div className="rl-empty">

                        <h3>
                            {error
                                ? "Unable to display requests"
                                : "No pending verification requests"}
                        </h3>

                        <p>
                            {error
                                ? "Refresh the dashboard to try again."
                                : "New mechanic profiles will appear here."}
                        </p>

                    </div>

                ) : (

                    <div className="rl-mechanic-list">

                        {mechanics.map(mechanic => (

                            <article
                                className="rl-review-card"
                                key={mechanic.id}
                            >

                                <div className="rl-panel-header">

                                    <div>

                                        <h3>
                                            {mechanic.businessName}
                                        </h3>

                                        <p className="rl-muted">
                                            {mechanic.fullName}
                                            {" · "}
                                            Profile #{mechanic.id}
                                        </p>

                                    </div>

                                    <span className="rl-status pending">
                                        PENDING
                                    </span>

                                </div>

                                <div className="rl-form-grid">

                                    <div>

                                        <p className="rl-muted">
                                            Experience
                                        </p>

                                        <strong>
                                            {mechanic.experienceYears} Years
                                        </strong>

                                    </div>

                                    <div>

                                        <p className="rl-muted">
                                            Service Radius
                                        </p>

                                        <strong>
                                            {mechanic.serviceRadiusKm} KM
                                        </strong>

                                    </div>

                                </div>

                                <h4>Supported Services</h4>

                                <div className="rl-tags">

                                    {mechanic.supportedServices.map(
                                        service => (

                                            <span key={service}>
                                                {service.replaceAll("_", " ")}
                                            </span>

                                        )
                                    )}

                                </div>

                                <h4>Supported Vehicles</h4>

                                <div className="rl-tags">

                                    {mechanic.supportedVehicles.map(
                                        vehicle => (

                                            <span key={vehicle}>
                                                {vehicle}
                                            </span>

                                        )
                                    )}

                                </div>

                                <p className="rl-muted">

                                    Submitted:{" "}

                                    {new Date(
                                        mechanic.createdAt
                                    ).toLocaleString()}

                                </p>

                                <div className="rl-actions">

                                    <button
                                        className="rl-button rl-green"
                                        disabled={processingId !== null}
                                        onClick={() =>
                                            handleDecision(
                                                mechanic.id,
                                                "approve"
                                            )
                                        }
                                    >
                                        {processingId === mechanic.id
                                            ? "Processing..."
                                            : "Approve Mechanic"}
                                    </button>

                                    <button
                                        className="rl-button rl-red"
                                        disabled={processingId !== null}
                                        onClick={() =>
                                            handleDecision(
                                                mechanic.id,
                                                "reject"
                                            )
                                        }
                                    >
                                        Reject Mechanic
                                    </button>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </section>

            <section className="rl-panel">

                <h2>Platform Monitoring</h2>

                <p className="rl-muted">
                    User administration, assistance monitoring
                    and service analytics will be implemented
                    in upcoming phases.
                </p>

            </section>

        </div>
    );
}