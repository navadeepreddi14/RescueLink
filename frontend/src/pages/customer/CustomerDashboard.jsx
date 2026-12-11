import { useEffect, useState } from "react";

import useAuth from "../../hooks/useAuth";

import LocationMap from "../../components/LocationMap";
import CustomerAssignment from "../../components/CustomerAssignment";

import {
    estimateAssistance,
    createAssistanceRequest,
    getActiveRequest,
    getMyRequests,
    cancelAssistanceRequest
} from "../../services/assistanceService";

import "../../styles/MechanicProfile.css";
import "../../styles/CustomerDashboard.css";

const VEHICLES = [
    "BIKE",
    "SCOOTER",
    "CAR",
    "SUV",
    "VAN"
];

const SERVICES = [
    "TYRE_PUNCTURE",
    "BATTERY_JUMPSTART",
    "FUEL_ASSISTANCE",
    "ENGINE_BREAKDOWN",
    "TOWING",
    "MINOR_REPAIR"
];

const INITIAL_FORM = {
    vehicleType: "BIKE",
    vehicleNumber: "",
    serviceType: "TYRE_PUNCTURE",
    description: "",
    latitude: 17.385044,
    longitude: 78.486671,
    address: "",
    searchRadiusKm: 10
};

function label(value) {
    return String(value).replaceAll("_", " ");
}

function money(value) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(value);
}

function getError(error) {

    return error.response?.data?.message
        || error.message
        || "Something went wrong.";
}

export default function CustomerDashboard() {

    const { user } = useAuth();

    const [form, setForm] = useState(INITIAL_FORM);

    const [locationConfirmed, setLocationConfirmed] =
        useState(false);

    const [mechanics, setMechanics] = useState([]);

    const [activeRequest, setActiveRequest] = useState(null);

    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(true);

    const [busy, setBusy] = useState(false);

    const [loadFailed, setLoadFailed] = useState(false);

    const [searched, setSearched] = useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");

    const [now, setNow] = useState(Date.now());

    async function loadDashboard() {

        setLoading(true);
        setLoadFailed(false);
        setError("");

        try {

            const [active, requests] = await Promise.all([
                getActiveRequest(),
                getMyRequests()
            ]);

            setActiveRequest(active);

            setHistory(requests.content ?? []);

        } catch (error) {

            setLoadFailed(true);
            setError(getError(error));

        } finally {

            setLoading(false);
        }
    }

    useEffect(() => {

        loadDashboard();

    }, []);

    useEffect(() => {

        const timer = setInterval(
            () => setNow(Date.now()),
            1000
        );

        return () => clearInterval(timer);

    }, []);

    useEffect(() => {

        if (!activeRequest) return;

        const timer = setInterval(async () => {

            try {

                const active = await getActiveRequest();

                setActiveRequest(active);

                if (!active) {

                    const requests = await getMyRequests();

                    setHistory(requests.content ?? []);
                }

            } catch (error) {

                setError(getError(error));
            }

        }, 10000);

        return () => clearInterval(timer);

    }, [activeRequest?.id]);

    function resetSearch() {

        setMechanics([]);
        setSearched(false);
    }

    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));

        resetSearch();
    }

    function changeLocation(latitude, longitude) {

        setForm(previous => ({
            ...previous,
            latitude,
            longitude
        }));

        setLocationConfirmed(true);

        resetSearch();
    }

    function detectLocation() {

        if (!navigator.geolocation) {

            setError("Geolocation is unavailable.");
            return;
        }

        setBusy(true);
        setError("");

        navigator.geolocation.getCurrentPosition(

            position => {

                changeLocation(
                    Number(position.coords.latitude.toFixed(7)),
                    Number(position.coords.longitude.toFixed(7))
                );

                setBusy(false);
            },

            error => {

                setError(error.message);
                setBusy(false);
            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }
        );
    }

    async function searchMechanics() {

        if (!locationConfirmed) {

            setError("Select or confirm your assistance location.");
            return;
        }

        const radius = Number(form.searchRadiusKm);

        if (!Number.isFinite(radius)
                || radius <= 0
                || radius > 100) {

            setError("Search radius must be between 0.01 and 100 km.");
            return;
        }

        setBusy(true);
        setError("");
        setSuccess("");
        resetSearch();

        try {

            const result = await estimateAssistance({

                latitude: Number(form.latitude),

                longitude: Number(form.longitude),

                searchRadiusKm: radius,

                vehicleType: form.vehicleType,

                serviceType: form.serviceType
            });

            setMechanics(result);

            setSearched(true);

        } catch (error) {

            setError(getError(error));

        } finally {

            setBusy(false);
        }
    }

    async function submitRequest(event) {

        event.preventDefault();

        if (!locationConfirmed || mechanics.length === 0) {

            setError("Find eligible mechanics before submitting.");
            return;
        }

        if (!form.description.trim()) {

            setError("Describe your vehicle problem.");
            return;
        }

        setBusy(true);
        setError("");
        setSuccess("");

        try {

            const result = await createAssistanceRequest({

                ...form,

                description: form.description.trim(),

                latitude: Number(form.latitude),

                longitude: Number(form.longitude),

                searchRadiusKm: Number(form.searchRadiusKm)
            });

            setActiveRequest(result);

            setSuccess("Assistance request created successfully.");

            resetSearch();

            const requests = await getMyRequests();

            setHistory(requests.content ?? []);

        } catch (error) {

            setError(getError(error));

        } finally {

            setBusy(false);
        }
    }

    async function cancelRequest() {

        const reason = window.prompt(
            "Enter the cancellation reason:"
        );

        if (!reason?.trim()) return;

        if (reason.trim().length > 255) {

            setError("Cancellation reason is too long.");
            return;
        }

        setBusy(true);
        setError("");
        setSuccess("");

        try {

            await cancelAssistanceRequest(
                activeRequest.id,
                reason.trim()
            );

            setActiveRequest(null);

            setSuccess("Assistance request cancelled.");

            const requests = await getMyRequests();

            setHistory(requests.content ?? []);

        } catch (error) {

            setError(getError(error));

        } finally {

            setBusy(false);
        }
    }

    const secondsRemaining = activeRequest

        ? Math.max(
            0,
            Math.ceil(
                (new Date(activeRequest.expiresAt).getTime() - now)
                / 1000
            )
        )

        : 0;

    const countdown =
        `${Math.floor(secondsRemaining / 60)}:${
            String(secondsRemaining % 60).padStart(2, "0")
        }`;

    return (

        <div className="rl-dashboard">

            <header className="rl-hero">

                <div>

                    <span className="rl-eyebrow">
                        CUSTOMER PORTAL
                    </span>

                    <h1>Welcome, {user?.fullName}</h1>

                    <p>
                        Find nearby roadside assistance providers.
                    </p>

                </div>

                <button
                    className="rl-button rl-secondary"
                    disabled={busy || loading}
                    onClick={loadDashboard}
                >
                    Refresh Dashboard
                </button>

            </header>

            {error && (
                <div className="rl-error">{error}</div>
            )}

            {success && (
                <div className="rl-success">{success}</div>
            )}

            {loading ? (

                <section className="rl-panel">
                    Loading dashboard...
                </section>

            ) : loadFailed ? (

                <section className="rl-panel">
                    Unable to load dashboard.
                    Please refresh and try again.
                </section>

            ) : activeRequest ? (

                <section className="rl-panel">

                    <div className="rl-panel-header">

                        <h2>Active Assistance Request</h2>

                        <span className="rl-status pending">
                            {activeRequest.status}
                        </span>

                    </div>

                    <p className="rl-muted">
                        {activeRequest.requestReference}
                    </p>

                    <div className="rl-stat-grid">

                        <div className="rl-stat">

                            <span>Service</span>

                            <strong>
                                {label(activeRequest.serviceType)}
                            </strong>

                        </div>

                        <div className="rl-stat">

                            <span>Estimated Cost</span>

                            <strong>
                                {money(activeRequest.estimatedCost)}
                            </strong>

                        </div>

                        {activeRequest.status === "SEARCHING" && (

                            <div className="rl-stat">

                                <span>Expires In</span>

                                <strong>{countdown}</strong>

                            </div>

                        )}

                    </div>

                    <p className="rl-muted">
                        {activeRequest.description}
                    </p>

                    <LocationMap
                        latitude={activeRequest.latitude}
                        longitude={activeRequest.longitude}
                        radius={activeRequest.searchRadiusKm}
                        readOnly
                    />

                    <div className="rl-notice">

                        {activeRequest.status === "SEARCHING"

                            ? "Searching for an eligible mechanic."

                            : "A mechanic has been assigned."}

                    </div>

                    {activeRequest.status === "SEARCHING" && (

                        <button
                            className="rl-button rl-red"
                            disabled={busy || secondsRemaining === 0}
                            onClick={cancelRequest}
                        >
                            Cancel Request
                        </button>

                    )}

                </section>

            ) : (

                <form onSubmit={submitRequest}>

                    <fieldset
                        className="rl-fieldset customer-fieldset"
                        disabled={busy}
                    >

                        <section className="rl-panel">

                            <h2>1. Vehicle and Service</h2>

                            <div className="rl-form-grid">

                                <label className="rl-field">

                                    Vehicle Type

                                    <select
                                        name="vehicleType"
                                        value={form.vehicleType}
                                        onChange={handleChange}
                                    >

                                        {VEHICLES.map(vehicle => (

                                            <option key={vehicle}>
                                                {vehicle}
                                            </option>

                                        ))}

                                    </select>

                                </label>

                                <label className="rl-field">

                                    Service Type

                                    <select
                                        name="serviceType"
                                        value={form.serviceType}
                                        onChange={handleChange}
                                    >

                                        {SERVICES.map(service => (

                                            <option
                                                key={service}
                                                value={service}
                                            >
                                                {label(service)}
                                            </option>

                                        ))}

                                    </select>

                                </label>

                                <label className="rl-field">

                                    Vehicle Number (Optional)

                                    <input
                                        name="vehicleNumber"
                                        value={form.vehicleNumber}
                                        onChange={handleChange}
                                        maxLength={20}
                                        placeholder="AP XX XX XXXX"
                                    />

                                </label>

                            </div>

                            <label className="rl-field">

                                Describe Your Problem

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    rows={4}
                                    maxLength={2000}
                                    required
                                    placeholder="Explain the vehicle breakdown..."
                                />

                            </label>

                        </section>

                        <section className="rl-panel">

                            <h2>2. Assistance Location</h2>

                            <p className="rl-muted">
                                Click the map or detect your current location.
                            </p>

                            <LocationMap
                                latitude={form.latitude}
                                longitude={form.longitude}
                                radius={form.searchRadiusKm || 0}
                                onLocationChange={changeLocation}
                                readOnly={busy}
                            />

                            <div className="rl-actions">

                                <button
                                    type="button"
                                    className="rl-button"
                                    onClick={detectLocation}
                                >
                                    Detect My Location
                                </button>

                                <button
                                    type="button"
                                    className="rl-button rl-secondary"
                                    onClick={() =>
                                        changeLocation(
                                            17.385044,
                                            78.486671
                                        )
                                    }
                                >
                                    Use Demo Location
                                </button>

                            </div>

                            <p className="rl-muted">
                                Location: {form.latitude},
                                {" "}{form.longitude}
                            </p>

                            <p className="rl-muted">
                                {locationConfirmed
                                    ? "Location selected"
                                    : "Select a location before searching"}
                            </p>

                            <div className="rl-form-grid">

                                <label className="rl-field">

                                    Address / Landmark

                                    <input
                                        name="address"
                                        value={form.address}
                                        onChange={handleChange}
                                        maxLength={255}
                                        placeholder="Nearby landmark"
                                    />

                                </label>

                                <label className="rl-field">

                                    Search Radius (KM)

                                    <input
                                        type="number"
                                        name="searchRadiusKm"
                                        min="0.01"
                                        max="100"
                                        step="0.01"
                                        value={form.searchRadiusKm}
                                        onChange={handleChange}
                                        required
                                    />

                                </label>

                            </div>

                        </section>

                        <section className="rl-panel">

                            <h2>3. Nearby Mechanics</h2>

                            <button
                                type="button"
                                className="rl-button"
                                onClick={searchMechanics}
                            >
                                {busy
                                    ? "Please wait..."
                                    : "Find Nearby Mechanics"}
                            </button>

                            {searched && mechanics.length === 0 && (

                                <div className="rl-empty">

                                    No eligible mechanics found.
                                    Try another radius or location.

                                </div>

                            )}

                            <div className="customer-mechanics">

                                {mechanics.map((mechanic, index) => (

                                    <article
                                        className="rl-review-card"
                                        key={mechanic.mechanicId}
                                    >

                                        {index === 0 && (

                                            <span className="rl-status approved">
                                                NEAREST MATCH
                                            </span>

                                        )}

                                        <h3>{mechanic.businessName}</h3>

                                        <p className="rl-muted">

                                            {mechanic.distanceKm} km
                                            {" · "}
                                            {mechanic.experienceYears} years experience

                                        </p>

                                        <p className="rl-muted">

                                            Rating: {mechanic.averageRating
                                                ?.toFixed(1) ?? "Not rated"}

                                            {" "}
                                            ({mechanic.reviewCount} reviews)

                                        </p>

                                        <div className="rl-form-grid">

                                            <div>

                                                <p className="rl-muted">
                                                    Estimated Cost
                                                </p>

                                                <strong className="customer-price">
                                                    {money(
                                                        mechanic.estimate.estimatedCost
                                                    )}
                                                </strong>

                                            </div>

                                            <div>

                                                <p className="rl-muted">
                                                    Approximate Arrival
                                                </p>

                                                <strong>
                                                    {mechanic.estimate.estimatedArrivalMinutes}
                                                    {" min"}
                                                </strong>

                                            </div>

                                        </div>

                                        <p className="rl-muted">
                                            {mechanic.estimate.disclaimer}
                                        </p>

                                    </article>

                                ))}

                            </div>

                            {mechanics.length > 0 && (

                                <div className="rl-actions">

                                    <button
                                        type="submit"
                                        className="rl-button"
                                    >
                                        Request Roadside Assistance
                                    </button>

                                </div>

                            )}

                        </section>

                    </fieldset>

                </form>

            )}

            {/* PHASE 7 - CUSTOMER ASSIGNMENT INTEGRATION */}

            <CustomerAssignment />

            {/* REQUEST HISTORY */}

            <section className="rl-panel">

                <h2>Request History</h2>

                {history.length === 0 ? (

                    <div className="rl-empty">
                        No assistance requests yet.
                    </div>

                ) : (

                    <div className="customer-table-wrapper">

                        <table className="customer-table">

                            <thead>

                                <tr>

                                    <th>Reference</th>

                                    <th>Service</th>

                                    <th>Vehicle</th>

                                    <th>Estimated Cost</th>

                                    <th>Status</th>

                                </tr>

                            </thead>

                            <tbody>

                                {history.map(request => (

                                    <tr key={request.id}>

                                        <td>
                                            {request.requestReference}
                                        </td>

                                        <td>
                                            {label(request.serviceType)}
                                        </td>

                                        <td>
                                            {request.vehicleType}
                                        </td>

                                        <td>
                                            {money(request.estimatedCost)}
                                        </td>

                                        <td>

                                            <span className="customer-status">
                                                {request.status}
                                            </span>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </section>

        </div>
    );
}