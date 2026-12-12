import { MapPin } from "lucide-react";
import "../styles/premium/tracking.css";
import {
    useEffect,
    useRef,
    useState
} from "react";

import useRealtime from "../hooks/useRealtime";

import {
    updateLocation
} from "../services/trackingService";

export default function MechanicLocationTracker({
    assignment
}) {

    const [mode, setMode] = useState("IDLE");

    const [error, setError] = useState("");

    const [position, setPosition] = useState(null);

    const lastSentRef = useRef(0);

    const sendingRef = useRef(false);

    const watchRef = useRef(null);

    const timerRef = useRef(null);

   const trackingAllowed =
    assignment.status === "EN_ROUTE";

    const { connected, publish } = useRealtime(event => {

        if (event.eventType === "LOCATION_ERROR") {

            setError(event.message);
        }
    });

    const connectionRef = useRef({
        connected,
        publish
    });

    useEffect(() => {

        connectionRef.current = {
            connected,
            publish
        };

    }, [connected, publish]);

    async function sendPosition(
        latitude,
        longitude,
        accuracy = null
    ) {

        if (!trackingAllowed) return;

        if (sendingRef.current) return;

        if (
            Date.now() - lastSentRef.current < 4000
        ) {
            return;
        }

        sendingRef.current = true;

        lastSentRef.current = Date.now();

        const payload = {

            assignmentId: assignment.id,

            latitude: Number(latitude.toFixed(7)),

            longitude: Number(longitude.toFixed(7)),

            accuracyMeters: accuracy === null

                ? null

                : Number(accuracy.toFixed(2))
        };

        try {

            const connection = connectionRef.current;

            if (connection.connected) {

                connection.publish(
                    "/app/location.update",
                    payload
                );

            } else {

                await updateLocation(

                    payload.assignmentId,

                    payload.latitude,

                    payload.longitude,

                    payload.accuracyMeters
                );
            }

            setPosition(payload);

            setError("");

        } catch (err) {

            setError(

                err.response?.data?.message ||

                err.message ||

                "Unable to send location"
            );

        } finally {

            sendingRef.current = false;
        }
    }

    function cleanupTracking() {

        if (watchRef.current !== null) {

            navigator.geolocation.clearWatch(
                watchRef.current
            );

            watchRef.current = null;
        }

        if (timerRef.current !== null) {

            clearInterval(timerRef.current);

            timerRef.current = null;
        }
    }

    function stopTracking() {

        cleanupTracking();

        setMode("IDLE");
    }

    function startGPS() {

        if (!trackingAllowed) return;

        stopTracking();

        if (!navigator.geolocation) {

            setError(
                "Geolocation is not supported"
            );

            return;
        }

        setMode("GPS");

        setError("");

        watchRef.current =
            navigator.geolocation.watchPosition(

                result => {

                    sendPosition(

                        result.coords.latitude,

                        result.coords.longitude,

                        result.coords.accuracy
                    );
                },

                err => {

                    setError(err.message);

                    stopTracking();
                },

                {

                    enableHighAccuracy: true,

                    maximumAge: 3000,

                    timeout: 15000
                }
            );
    }

    function startSimulator() {

        if (
            !import.meta.env.DEV ||
            !trackingAllowed
        ) {
            return;
        }

        stopTracking();

        setMode("SIMULATION");

        setError("");

        const customerLat =
            Number(assignment.latitude);

        const customerLng =
            Number(assignment.longitude);

        const startLat =
            customerLat + 0.018;

        const startLng =
            customerLng + 0.012;

        const totalSteps = 20;

        let step = 0;

        const tick = () => {

            const progress = step / totalSteps;

            const latitude =

                startLat +

                (customerLat - startLat) *

                progress;

            const longitude =

                startLng +

                (customerLng - startLng) *

                progress;

            sendPosition(
                latitude,
                longitude,
                null
            );

            if (step >= totalSteps) {

                stopTracking();

                return;
            }

            step++;
        };

        timerRef.current = setInterval(
            tick,
            5000
        );

        tick();
    }

    useEffect(() => {

        if (!trackingAllowed) {

            cleanupTracking();

            setMode("IDLE");
        }

        return cleanupTracking;

    }, [assignment.id, trackingAllowed]);

    if (!trackingAllowed) {

        return null;
    }

    return (

        <section
            className="rl-panel tracking-panel"
            style={{ marginTop: 24 }}
        >

            <div className="tracking-heading">

            <div className="tracking-heading-icon">
                <MapPin size={24} />
            </div>

            <div>
                <h3>Location Sharing</h3>
                <p>Share your position during active travel</p>
            </div>

        </div>

            <div className="tracking-gps-mode">
            Tracking mode: <strong>{mode}</strong>
        </div>

            <p>

                {connected

                    ? "WebSocket connected"

                    : "REST fallback available"}

            </p>

            {mode === "SIMULATION" && (

                <p style={{ color: "#fb923c" }}>

                    DEVELOPMENT SIMULATION —
                    Not actual GPS movement.

                </p>

            )}

            {error && (

                <p style={{ color: "#f87171" }}>

                    {error}

                </p>

            )}

            {position && (

            <div className="tracking-metrics">

                <div className="tracking-metric">
                    <span>Latitude</span>
                    <strong>{position.latitude}</strong>
                </div>

                <div className="tracking-metric">
                    <span>Longitude</span>
                    <strong>{position.longitude}</strong>
                </div>

            </div>

        )}

            <div className="rl-actions">

                <button

                    type="button"

                    className="rl-button"

                    disabled={mode !== "IDLE"}

                    onClick={startGPS}

                >

                    Start GPS Tracking

                </button>

                {import.meta.env.DEV && (

                    <button

                        type="button"

                        className="rl-button"

                        disabled={mode !== "IDLE"}

                        onClick={startSimulator}

                    >

                        Start Demo Simulator

                    </button>

                )}

                <button

                    type="button"

                    className="rl-button"

                    disabled={mode === "IDLE"}

                    onClick={stopTracking}

                >

                    Stop Tracking

                </button>

            </div>

        </section>
    );
}
