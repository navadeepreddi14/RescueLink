
import {
    useEffect,
    useState,
    useCallback,
    useRef
} from "react";

import useRealtime from "../hooks/useRealtime";

import RealtimeStatus from "./RealtimeStatus";

import AssignmentChat from "./AssignmentChat";

import LiveTrackingMap from "./LiveTrackingMap";

import CustomerServiceProgress
    from "./CustomerServiceProgress";

import CancelAssignmentButton
    from "./CancelAssignmentButton";

import ServiceHistory from "./ServiceHistory";

import {
    getActiveAssignment
} from "../services/assignmentService";

import "../styles/Realtime.css";

import "../styles/ServiceProgress.css";

export default function CustomerAssignment() {

    const [assignment, setAssignment] =
        useState(null);

    const [error, setError] = useState("");

    const [historyVersion, setHistoryVersion] =
        useState(0);

    const refreshingRef = useRef(false);

    const refresh = useCallback(async () => {

        if (refreshingRef.current) return;

        refreshingRef.current = true;

        try {

            const result = await getActiveAssignment();

            setAssignment(result);

            setError("");

        } catch {

            setError("Unable to load active assignment");

        } finally {

            refreshingRef.current = false;
        }

    }, []);

    const { connected, connectionError } =
        useRealtime(event => {

            if ([

                "ASSISTANCE_ASSIGNED",

                "ASSIGNMENT_STATUS_UPDATED",

                "ASSISTANCE_CANCELLED",

                "CONNECTION_READY"

            ].includes(event.eventType)) {

                refresh();
            }
        });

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

    async function handleUpdated(updated) {

        setAssignment(updated);

        setHistoryVersion(previous => previous + 1);

        await refresh();
    }

    return (

        <>

            <section className="rl-panel">

                <div className="history-heading">

                    <h3>Assigned Mechanic</h3>

                    <RealtimeStatus
                        connected={connected}
                        error={connectionError}
                    />

                </div>

                {error && (

                    <div className="service-error">
                        {error}
                    </div>

                )}

                {!assignment && (

                    <p>No active mechanic assignment.</p>

                )}

                {assignment && (

                    <>

                        <div className="history-card">

                            <h3>
                                {assignment.mechanicName}
                            </h3>

                            <p>{assignment.businessName}</p>

                            <p>
                                Reference:{" "}
                                {assignment.requestReference}
                            </p>

                            <p>
                                Status:{" "}
                                {assignment.status.replaceAll("_", " ")}
                            </p>

                            <p>
                                Distance at acceptance:{" "}
                                {assignment.distanceKm} km
                            </p>

                            <p>
                                Estimated arrival:{" "}
                                {assignment.estimatedArrivalMinutes}
                                {" "}minutes
                            </p>

                            <p>
                                Estimated Cost:{" "}
                                ₹{assignment.estimatedCost}
                            </p>

                        </div>

                        <CustomerServiceProgress
                            key={`progress-${assignment.id}`}
                            assignment={assignment}
                            onUpdated={handleUpdated}
                        />

                        <CancelAssignmentButton

                            key={`cancel-${assignment.id}`}

                            assignment={assignment}

                            onCancelled={async () => {

                                setAssignment(null);

                                setHistoryVersion(
                                    previous => previous + 1
                                );

                                await refresh();
                            }}

                        />

                        {assignment.status === "EN_ROUTE" && (

                            <LiveTrackingMap
                                key={`map-${assignment.id}`}
                                assignment={assignment}
                            />

                        )}

                        <AssignmentChat
                            key={`chat-${assignment.id}`}
                            assignment={assignment}
                        />

                    </>

                )}

            </section>

            <ServiceHistory key={historyVersion} />

        </>
    );
}
