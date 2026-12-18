import useClock from "../hooks/useClock";
import {
    useEffect,
    useRef,
    useState,
    useCallback
} from "react";

import useRealtime from "../hooks/useRealtime";

import RealtimeStatus from "./RealtimeStatus";
import AssignmentChat from "./AssignmentChat";
import MechanicLocationTracker from "./MechanicLocationTracker";
import MechanicServiceProgress from "./MechanicServiceProgress";

import {
    getAvailableRequests,
    acceptRequest,
    getActiveAssignment
} from "../services/assignmentService";

import "../styles/MechanicProfile.css";
import "../styles/CustomerDashboard.css";
import "../styles/Realtime.css";
import "../styles/ServiceProgress.css";

export default function MechanicRequests({
    onAssignmentAccepted
}) {

    // COMPONENT STATE

    const [requests, setRequests] = useState([]);

    const [assignment, setAssignment] = useState(null);

    const [loading, setLoading] = useState(true);

    const [processing, setProcessing] = useState(null);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");


    // CONCURRENCY GUARDS

    const now = useClock(1000);
    const refreshingRef = useRef(false);

    const acceptingRef = useRef(false);

    const refreshAgainRef = useRef(false);

    const assignmentRef = useRef(null);

    const profileRefreshRef = useRef(
        onAssignmentAccepted
    );

    useEffect(() => {

        profileRefreshRef.current =
            onAssignmentAccepted;

    }, [onAssignmentAccepted]);


    // REFRESH ACTIVE ASSIGNMENT AND AVAILABLE REQUESTS

    const refresh = useCallback(async () => {

        if (
            refreshingRef.current ||
            acceptingRef.current
        ) {

            refreshAgainRef.current = true;

            return;
        }

        refreshingRef.current = true;

        try {

            do {

                refreshAgainRef.current = false;

                const previousAssignment =
                    assignmentRef.current;

                const activeAssignment =
                    await getActiveAssignment();

                if (acceptingRef.current) {

                    refreshAgainRef.current = true;

                    break;
                }

                assignmentRef.current =
                    activeAssignment;

                setAssignment(activeAssignment);


                // ACTIVE ASSIGNMENT EXISTS

                if (activeAssignment) {

                    setRequests([]);

                } else {

                    const availableRequests =
                        await getAvailableRequests();

                    if (!acceptingRef.current) {

                        setRequests(
                            availableRequests || []
                        );
                    }
                }


                // REFRESH PROFILE WHEN ASSIGNMENT ENDS

                if (
                    previousAssignment &&
                    !activeAssignment
                ) {

                    await profileRefreshRef.current?.();
                }

                setError("");

            } while (
                refreshAgainRef.current &&
                !acceptingRef.current
            );

        } catch (err) {

            setError(

                err.response?.data?.message ||

                "Unable to load assistance requests"
            );

        } finally {

            refreshingRef.current = false;

            setLoading(false);
        }

    }, []);


    // REAL-TIME WEBSOCKET NOTIFICATIONS

    const {
        connected,
        connectionError
    } = useRealtime(event => {

        const refreshEvents = [

            "ASSISTANCE_CREATED",

            "ASSISTANCE_ASSIGNED",

            "ASSISTANCE_CANCELLED",

            "ASSISTANCE_EXPIRED",

            "ASSIGNMENT_STATUS_UPDATED",

            "CONNECTION_READY"
        ];

        if (
            refreshEvents.includes(event.eventType)
        ) {

            refresh();
        }
    });


    // INITIAL LOAD AND REST FALLBACK

    useEffect(() => {

        const firstLoad = window.setTimeout(() => refresh(), 0);

        const interval = setInterval(

            refresh,

            10000
        );

        return () => {
            window.clearTimeout(firstLoad);

            clearInterval(interval);
        };

    }, [refresh]);


    // ACCEPT ASSISTANCE REQUEST

    async function handleAccept(requestId) {

        if (
            acceptingRef.current ||
            assignmentRef.current
        ) {

            return;
        }

        const confirmed = window.confirm(

            "Accept this roadside assistance request?"
        );

        if (!confirmed) {

            return;
        }

        acceptingRef.current = true;

        setProcessing(requestId);

        setError("");

        setSuccess("");

        let failureMessage = "";

        try {

            const result =
                await acceptRequest(requestId);

            assignmentRef.current = result;

            setAssignment(result);

            setRequests([]);

            setSuccess(

                "Assistance request accepted successfully."
            );

            await profileRefreshRef.current?.();

        } catch (err) {

            failureMessage =

                err.response?.data?.message ||

                "Unable to accept assistance request";

        } finally {

            acceptingRef.current = false;

            setProcessing(null);

            await refresh();

            if (failureMessage) {

                setError(failureMessage);
            }
        }
    }


    // UPDATE ASSIGNMENT AFTER SERVICE ACTION

    async function handleAssignmentUpdated(updated) {

        assignmentRef.current = updated;

        setAssignment(updated);

        setSuccess(

            "Service progress updated successfully."
        );

        await refresh();

        await profileRefreshRef.current?.();
    }


    // FORMAT STATUS AND SERVICE TYPES

    function formatText(value) {

        return String(value || "")

            .replaceAll("_", " ");
    }


    // FORMAT DATE AND TIME

    function formatDate(value) {

        if (!value) {

            return "Not available";
        }

        return new Date(value).toLocaleString();
    }


    // CHECK REQUEST EXPIRATION

    function isExpired(expiresAt) {

        return new Date(expiresAt).getTime()
            <= now;
    }


    // COMPONENT UI

    return (

        <section className="rl-panel">

            <div className="history-heading">

                <div>

                    <h2>Roadside Assistance</h2>

                    <p>

                        Accept nearby requests and manage
                        your assigned services.

                    </p>

                </div>

                <RealtimeStatus

                    connected={connected}

                    error={connectionError}

                />

            </div>


            {/* ERROR MESSAGE */}

            {error && (

                <div className="service-error">

                    {error}

                </div>

            )}


            {/* SUCCESS MESSAGE */}

            {success && (

                <div className="service-success">

                    {success}

                </div>

            )}


            {/* LOADING STATE */}

            {loading && (

                <p>Loading assistance requests...</p>

            )}


            {/* ACTIVE ASSIGNMENT */}

            {assignment && (

                <>

                    <div className="history-card">

                        <div className="history-heading">

                            <h3>Active Assignment</h3>

                            <span className="history-status">

                                {formatText(
                                    assignment.status
                                )}

                            </span>

                        </div>

                        <div className="history-details">

                            <p>

                                <strong>Reference:</strong>{" "}

                                {assignment.requestReference}

                            </p>

                            <p>

                                <strong>Customer:</strong>{" "}

                                {assignment.customerName}

                            </p>

                            <p>

                                <strong>Vehicle:</strong>{" "}

                                {formatText(
                                    assignment.vehicleType
                                )}

                            </p>

                            <p>

                                <strong>Service:</strong>{" "}

                                {formatText(
                                    assignment.serviceType
                                )}

                            </p>

                            <p>

                                <strong>Description:</strong>{" "}

                                {assignment.description}

                            </p>

                            <p>

                                <strong>
                                    Distance at Acceptance:
                                </strong>{" "}

                                {assignment.distanceKm} km

                            </p>

                            <p>

                                <strong>
                                    Estimated Arrival:
                                </strong>{" "}

                                {assignment.estimatedArrivalMinutes}

                                {" "}minutes

                            </p>

                            <p>

                                <strong>
                                    Estimated Cost:
                                </strong>{" "}

                                ₹{assignment.estimatedCost}

                            </p>

                            {assignment.finalCost != null && (

                                <p>

                                    <strong>
                                        Final Cost:
                                    </strong>{" "}

                                    ₹{assignment.finalCost}

                                </p>

                            )}

                            <p>

                                <strong>
                                    Accepted At:
                                </strong>{" "}

                                {formatDate(
                                    assignment.acceptedAt
                                )}

                            </p>

                        </div>

                        <div className="rl-actions">

                            <a

                                className="service-secondary"

                                href={
                                    `https://www.openstreetmap.org/?mlat=${assignment.latitude}&mlon=${assignment.longitude}#map=16/${assignment.latitude}/${assignment.longitude}`
                                }

                                target="_blank"

                                rel="noopener noreferrer"

                            >

                                View Customer Location

                            </a>

                            <button

                                type="button"

                                className="service-secondary"

                                onClick={refresh}

                            >

                                Refresh Assignment

                            </button>

                        </div>

                    </div>


                    {/* PHASE 10 - SERVICE PROGRESS */}

                    <MechanicServiceProgress

                        key={`progress-${assignment.id}`}

                        assignment={assignment}

                        onUpdated={
                            handleAssignmentUpdated
                        }

                    />


                    {/* PHASE 9 - LIVE GPS TRACKING */}

                    {assignment.status === "EN_ROUTE" && (

                        <MechanicLocationTracker

                            key={`tracking-${assignment.id}`}

                            assignment={assignment}

                        />

                    )}


                    {/* PHASE 9 - PRIVATE CHAT */}

                    <AssignmentChat

                        key={`chat-${assignment.id}`}

                        assignment={assignment}

                    />

                </>

            )}


            {/* AVAILABLE ASSISTANCE REQUESTS */}

            {!assignment && !loading && (

                <>

                    <div className="history-heading">

                        <h3>

                            Available Requests

                            {" "}({requests.length})

                        </h3>

                        <button

                            type="button"

                            className="service-secondary"

                            disabled={processing !== null}

                            onClick={refresh}

                        >

                            Refresh Requests

                        </button>

                    </div>


                    {/* NO AVAILABLE REQUESTS */}

                    {requests.length === 0 && (

                        <div className="rl-empty">

                            <h4>

                                No nearby requests available

                            </h4>

                            <p>

                                Make sure your profile is
                                approved, your availability
                                is AVAILABLE, and your location
                                is up to date.

                            </p>

                            <p>

                                New eligible requests will
                                appear automatically.

                            </p>

                        </div>

                    )}


                    {/* REQUEST CARDS */}

                    {requests.map(request => (

                        <article

                            className="history-card"

                            key={request.requestId}

                        >

                            <div className="history-heading">

                                <h3>

                                    {formatText(
                                        request.serviceType
                                    )}

                                </h3>

                                <span className="history-status">

                                    {isExpired(
                                        request.expiresAt
                                    )

                                        ? "EXPIRED"

                                        : "SEARCHING"}

                                </span>

                            </div>

                            <div className="history-details">

                                <p>

                                    <strong>
                                        Request Reference:
                                    </strong>{" "}

                                    {request.requestReference}

                                </p>

                                <p>

                                    <strong>Vehicle:</strong>{" "}

                                    {formatText(
                                        request.vehicleType
                                    )}

                                </p>

                                <p>

                                    <strong>
                                        Description:
                                    </strong>{" "}

                                    {request.description}

                                </p>

                                <p>

                                    <strong>Distance:</strong>{" "}

                                    {request.distanceKm} km

                                </p>

                                <p>

                                    <strong>
                                        Estimated Arrival:
                                    </strong>{" "}

                                    {request.estimate
                                        ?.estimatedArrivalMinutes}

                                    {" "}minutes

                                </p>

                                <p>

                                    <strong>
                                        Estimated Earnings:
                                    </strong>{" "}

                                    ₹{request.estimate
                                        ?.estimatedCost}

                                </p>

                                <p>

                                    <strong>Created:</strong>{" "}

                                    {formatDate(
                                        request.createdAt
                                    )}

                                </p>

                                <p>

                                    <strong>Expires:</strong>{" "}

                                    {formatDate(
                                        request.expiresAt
                                    )}

                                </p>

                            </div>

                            <button

                                type="button"

                                className="service-action"

                                disabled={

                                    processing !== null ||

                                    isExpired(
                                        request.expiresAt
                                    )
                                }

                                onClick={() =>

                                    handleAccept(
                                        request.requestId
                                    )
                                }

                            >

                                {processing ===
                                    request.requestId

                                    ? "Accepting..."

                                    : isExpired(
                                        request.expiresAt
                                    )

                                        ? "Request Expired"

                                        : "Accept Request"}

                            </button>

                        </article>

                    ))}

                </>

            )}

        </section>
    );
}