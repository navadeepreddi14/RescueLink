
import { useEffect, useState, useCallback, useRef } from "react";

import useAuth from "../hooks/useAuth";
import useRealtime from "../hooks/useRealtime";

import { getMyAssignments } from "../services/assignmentService";

import ReviewForm from "./ReviewForm";

import "../styles/ServiceProgress.css";

export default function ServiceHistory() {

    const { user } = useAuth();

    const [assignments, setAssignments] = useState([]);
    const [page, setPage] = useState(0);
    const [last, setLast] = useState(true);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedId, setSelectedId] = useState(null);

    const requestVersion = useRef(0);

    // LOAD SERVICE HISTORY

    const loadHistory = useCallback(async () => {

        const version = ++requestVersion.current;

        setLoading(true);

        try {

            const result = await getMyAssignments(page, 10);

            if (version !== requestVersion.current) {
                return;
            }

            setAssignments(result.content || []);
            setLast(result.last ?? true);
            setError("");

        } catch (err) {

            if (version !== requestVersion.current) {
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to load service history"
            );

        } finally {

            if (version === requestVersion.current) {
                setLoading(false);
            }
        }

    }, [page]);

    // WEBSOCKET NOTIFICATIONS

    useRealtime(event => {

        const refreshEvents = [
            "ASSIGNMENT_STATUS_UPDATED",
            "ASSISTANCE_ASSIGNED",
            "ASSISTANCE_CANCELLED",
            "CONNECTION_READY"
        ];

        if (refreshEvents.includes(event.eventType)) {
            loadHistory();
        }
    });

    // INITIAL LOAD AND POLLING

    useEffect(() => {

        const firstLoad = window.setTimeout(() => loadHistory(), 0);

        const interval = setInterval(loadHistory, 15000);

        function invalidateRequests() {
            requestVersion.current += 1;
        }

        return () => {
            window.clearTimeout(firstLoad);
            clearInterval(interval);
            invalidateRequests();
        };

    }, [loadHistory]);

    // FORMAT TEXT

    function formatText(value) {

        return String(value || "").replaceAll("_", " ");
    }

    // FORMAT DATE

    function formatDate(value) {

        if (!value) {
            return "Not available";
        }

        return new Date(value).toLocaleString();
    }

    // FORMAT CURRENCY

    function formatCurrency(value) {

        if (value == null) {
            return "Not submitted";
        }

        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
        }).format(value);
    }

    // COMPONENT UI

    return (

        <section className="service-history">



            <div className="history-heading">

                <div>
                    <h3>Service History</h3>

                    <p>
                        View your roadside assistance records.
                    </p>
                </div>

                <button
                    type="button"
                    className="service-secondary"
                    disabled={loading}
                    onClick={loadHistory}
                >
                    {loading ? "Refreshing..." : "Refresh"}
                </button>

            </div>

            {loading && assignments.length === 0 && (
                <p>Loading service history...</p>
            )}

            {error && (
                <div className="service-error">
                    {error}
                </div>
            )}

            {!loading && !error && assignments.length === 0 && (

                <div className="rl-empty">

                    <h4>No service records available</h4>

                    <p>
                        Your assistance assignments will appear here.
                    </p>

                </div>
            )}

            {assignments.map(assignment => (

                <article
                    className="history-card"
                    key={assignment.id}
                >

                    <div className="history-heading">

                        <strong>
                            {assignment.requestReference}
                        </strong>

                        <span
                            className="history-status"
                            style={{
                                background:
                                    assignment.status === "COMPLETED"
                                        ? "#14532d"
                                        : assignment.status === "CANCELLED"
                                            ? "#7f1d1d"
                                            : "#334155",

                                color:
                                    assignment.status === "COMPLETED"
                                        ? "#bbf7d0"
                                        : assignment.status === "CANCELLED"
                                            ? "#fecaca"
                                            : "#fdba74"
                            }}
                        >
                            {formatText(assignment.status)}
                        </span>

                    </div>

                    <div className="history-details">

                        <p>
                            <strong>Assignment ID: </strong>
                            {assignment.id}
                        </p>

                        <p>
                            <strong>Service: </strong>
                            {formatText(assignment.serviceType)}
                        </p>

                        <p>
                            <strong>Vehicle: </strong>
                            {formatText(assignment.vehicleType)}
                        </p>

                        {user?.role === "CUSTOMER" ? (

                            <>
                                <p>
                                    <strong>Mechanic: </strong>
                                    {assignment.mechanicName}
                                </p>

                                <p>
                                    <strong>Business: </strong>
                                    {assignment.businessName}
                                </p>
                            </>

                        ) : (

                            <p>
                                <strong>Customer: </strong>
                                {assignment.customerName}
                            </p>

                        )}

                        <p>
                            <strong>Description: </strong>
                            {assignment.description}
                        </p>

                        <p>
                            <strong>Distance: </strong>
                            {assignment.distanceKm} km
                        </p>

                        <p>
                            <strong>Estimated Cost: </strong>
                            {formatCurrency(assignment.estimatedCost)}
                        </p>

                        <p>
                            <strong>Final Cost: </strong>
                            {formatCurrency(assignment.finalCost)}
                        </p>

                        <p>
                            <strong>Accepted At: </strong>
                            {formatDate(assignment.acceptedAt)}
                        </p>

                    </div>

                    {assignment.status === "COMPLETED" && (

                        <div className="service-success">
                            Service completed successfully.

                        </div>

                    )}



    {assignment.status === "CANCELLED" && (

                        <div className="service-cancelled">

                            <strong>Service Cancelled</strong>

                            <p>
                                This assistance assignment is no longer active.
                            </p>

                        </div>

                    )}

                    {user?.role === "CUSTOMER" &&
                        assignment.status === "COMPLETED" && (

                            <>

                                <button
                                    type="button"
                                    className="service-secondary"
                                    onClick={() => setSelectedId(
                                        selectedId === assignment.id
                                            ? null
                                            : assignment.id
                                    )}
                                >
                                    {selectedId === assignment.id
                                        ? "Close Review"
                                        : "Rate / View Review"}
                                </button>

                                {selectedId === assignment.id && (

                                    <ReviewForm
                                        key={assignment.id}
                                        assignmentId={assignment.id}
                                    />

                                )}

                            </>

                        )}

                </article>

            ))}

            <div className="history-pagination">

                <button
                    type="button"
                    className="service-secondary"
                    disabled={page === 0 || loading}
                    onClick={() => {
                        setSelectedId(null);
                        setPage(previous => previous - 1);
                    }}
                >
                    Previous
                </button>

                <span>Page {page + 1}</span>

                <button
                    type="button"
                    className="service-secondary"
                    disabled={last || loading}
                    onClick={() => {
                        setSelectedId(null);
                        setPage(previous => previous + 1);
                    }}
                >
                    Next
                </button>

            </div>

        </section>
    );
}