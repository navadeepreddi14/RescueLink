import {
    useEffect,
    useState,
    useRef,
    useCallback
} from "react";

import {
    Navigation,
    LocateFixed,
    Route,
    Clock,
    MapPin
} from "lucide-react";

import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    Polyline,
    useMap
} from "react-leaflet";

import L from "leaflet";

import {
    customerIcon,
    mechanicIcon
} from "../utils/mapIcons";

import useRealtime from "../hooks/useRealtime";
import { getLatestLocation } from "../services/trackingService";

import "leaflet/dist/leaflet.css";
import "../styles/premium/tracking.css";
import "../styles/premium/map-theme.css";

const combinedIcon = L.divIcon({
    className: "rl-custom-map-icon",
    html: '<div class="rl-combined-marker">C + M</div>',
    iconSize: [56, 42],
    iconAnchor: [28, 21]
});

function validPosition(lat, lng) {
    return Number.isFinite(lat)
        && Number.isFinite(lng)
        && Math.abs(lat) <= 90
        && Math.abs(lng) <= 180;
}

function distance(a, b) {
    const rad = n => n * Math.PI / 180;

    const h =
        Math.sin(rad(b[0] - a[0]) / 2) ** 2 +
        Math.cos(rad(a[0])) *
        Math.cos(rad(b[0])) *
        Math.sin(rad(b[1] - a[1]) / 2) ** 2;

    return 6371.0088 * 2 *
        Math.asin(Math.sqrt(Math.min(1, h)));
}

function MapControls({
    customer,
    mechanic,
    route
}) {
    const map = useMap();
    const fitted = useRef(false);

    const lat = mechanic?.[0];
    const lng = mechanic?.[1];

    useEffect(() => {
        if (fitted.current || lat == null || lng == null) {
            return;
        }

        fitted.current = true;

        map.fitBounds(
            [customer, [lat, lng]],
            {
                padding: [65, 65],
                maxZoom: 16
            }
        );
    }, [map, customer, lat, lng]);

    function fitRoute() {
        const points = route?.length
            ? route
            : mechanic
                ? [customer, mechanic]
                : [customer];

        map.fitBounds(points, {
            padding: [55, 55],
            maxZoom: 17,
            animate: true
        });
    }

    return (
        <div
            className="rl-map-actions"
            onMouseDown={e => e.stopPropagation()}
            onDoubleClick={e => e.stopPropagation()}
        >
            <button
                type="button"
                title="Center on customer"
                aria-label="Center on customer"
                onClick={() => map.flyTo(customer, 16)}
            >
                <LocateFixed size={19} />
            </button>

            <button
                type="button"
                title="Fit complete route"
                aria-label="Fit complete route"
                onClick={fitRoute}
            >
                <Route size={19} />
            </button>
        </div>
    );
}

function SmoothMechanic({ position }) {
    const marker = useRef(null);
    const lat = position[0];
    const lng = position[1];

    useEffect(() => {
        const instance = marker.current;
        if (!instance) return;

        const start = instance.getLatLng();

        if (window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches) {
            instance.setLatLng([lat, lng]);
            return;
        }

        let frame;
        const begin = performance.now();

        function animate(now) {
            const progress = Math.min(
                (now - begin) / 700,
                1
            );

            instance.setLatLng([
                start.lat + (lat - start.lat) * progress,
                start.lng + (lng - start.lng) * progress
            ]);

            if (progress < 1) {
                frame = requestAnimationFrame(animate);
            }
        }

        frame = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(frame);

    }, [lat, lng]);

    const [initial] = useState(position);

    return (
        <Marker
            ref={marker}
            position={initial}
            icon={mechanicIcon}
            zIndexOffset={500}
        >
            <Popup>Latest reported mechanic location</Popup>
        </Marker>
    );
}

function useDrivingRoute(customer, mechanic) {
    const [route, setRoute] = useState(null);
    const [status, setStatus] = useState("waiting");
    const lastRequest = useRef(null);

    const cLat = customer[0];
    const cLng = customer[1];
    const mLat = mechanic?.[0];
    const mLng = mechanic?.[1];

    const latest = useRef(null);

    useEffect(() => {
        latest.current = {
            cLat, cLng, mLat, mLng
        };
    }, [cLat, cLng, mLat, mLng]);

    useEffect(() => {
        let disposed = false;
        let controller;
        let busy = false;

        async function update() {
            const p = latest.current;

            if (!p || busy) return;

            if (
                !validPosition(p.mLat, p.mLng) ||
                !validPosition(p.cLat, p.cLng)
            ) {
                setRoute(null);
                setStatus("waiting");
                return;
            }

            const from = [p.mLat, p.mLng];
            const to = [p.cLat, p.cLng];

            if (distance(from, to) < 0.03) {
                setRoute(null);
                setStatus("nearby");
                return;
            }

            const previous = lastRequest.current;

            if (
                previous &&
                Date.now() - previous.time < 60000 &&
                distance(previous.from, from) < 0.1 &&
                distance(previous.to, to) < 0.03
            ) {
                return;
            }

            lastRequest.current = {
                from,
                to,
                time: Date.now()
            };

            busy = true;
            controller = new AbortController();

            const timeout = setTimeout(
                () => controller.abort(),
                10000
            );

            setStatus("loading");

            try {
                const coordinates =
                    p.mLng + "," + p.mLat + ";" +
                    p.cLng + "," + p.cLat;

                const url =
                    "https://router.project-osrm.org/route/v1/driving/" +
                    coordinates +
                    "?overview=full&geometries=geojson&steps=false";

                const response = await fetch(url, {
                    signal: controller.signal
                });

                if (!response.ok) {
                    throw new Error("Routing unavailable");
                }

                const data = await response.json();
                const result = data.routes?.[0];

                if (
                    data.code !== "Ok" ||
                    !result ||
                    !Array.isArray(result.geometry?.coordinates) ||
                    !Number.isFinite(result.distance) ||
                    !Number.isFinite(result.duration)
                ) {
                    throw new Error("Invalid route");
                }

                if (disposed) return;

                setRoute({
                    positions: result.geometry.coordinates.map(
                        point => [point[1], point[0]]
                    ),
                    distance: result.distance / 1000,
                    minutes: Math.ceil(result.duration / 60),
                    updatedAt: Date.now()
                });

                setStatus("ready");

            } catch {
                if (!disposed) {
                    setRoute(null);
                    setStatus("fallback");
                }
            } finally {
                clearTimeout(timeout);
                busy = false;
            }
        }

        update();

        const timer = setInterval(update, 15000);

        return () => {
            disposed = true;
            clearInterval(timer);
            controller?.abort();
            lastRequest.current = null;
        };

    }, []);

    return { route, status };
}

function TrackingContent({ assignment }) {
    const [location, setLocation] = useState(null);
    const [error, setError] = useState("");
    const [routingEnabled, setRoutingEnabled] = useState(false);

    const active = useRef(false);
    const loading = useRef(false);
    const generation = useRef(0);

    const assignmentId = assignment.id;

    const customer = [
        Number(assignment.latitude),
        Number(assignment.longitude)
    ];

    const mechanic = location &&
        location.latitude != null &&
        location.longitude != null &&
        validPosition(
            Number(location.latitude),
            Number(location.longitude)
        )
        ? [
            Number(location.latitude),
            Number(location.longitude)
        ]
        : null;

    const refreshLocation = useCallback(async () => {
        if (!active.current || loading.current) return;

        loading.current = true;
        const version = generation.current;

        try {
            const result = await getLatestLocation(assignmentId);

            if (
                active.current &&
                version === generation.current
            ) {
                setLocation(result);
                setError("");
            }

        } catch (err) {
            if (
                active.current &&
                version === generation.current
            ) {
                if (err.response?.status === 409) {
                    setLocation(null);
                    setError("Live tracking has ended.");
                } else {
                    setError("Unable to refresh mechanic location.");
                }
            }
        } finally {
            if (version === generation.current) {
                loading.current = false;
            }
        }

    }, [assignmentId]);

    const { connected } = useRealtime(event => {
        if (
            event.eventType === "CONNECTION_READY" ||
            (
                event.eventType === "LOCATION_UPDATED" &&
                String(event.referenceId) === String(assignmentId)
            )
        ) {
            refreshLocation();
        }
    });

    useEffect(() => {
        active.current = true;
        generation.current++;
        const firstLoad = window.setTimeout(() => refreshLocation(), 0);

        const timer = setInterval(
            refreshLocation,
            10000
        );

        return () => {
            window.clearTimeout(firstLoad);
            active.current = false;
            loading.current = false;
            clearInterval(timer);
        };

    }, [refreshLocation]);

    if (
        assignment.latitude == null ||
        assignment.longitude == null ||
        !validPosition(customer[0], customer[1])
    ) {
        return <p>Customer location is unavailable.</p>;
    }

    return (
        <section className="rl-panel tracking-panel rl-map-v2">

            <div className="tracking-heading">
                <div className="tracking-heading-icon">
                    <Navigation size={24} />
                </div>

                <div>
                    <h3>Live Mechanic Navigation</h3>
                    <p>
                        {connected
                            ? "Real-time connection active"
                            : "Periodic location refresh"}
                    </p>
                </div>
            </div>

            {error && (
                <p className="tracking-error" role="alert">
                    {error}
                </p>
            )}

            <label className="rl-routing-consent">
                <input
                    type="checkbox"
                    checked={routingEnabled}
                    onChange={e =>
                        setRoutingEnabled(e.target.checked)
                    }
                />

                Enable road routing (OSRM)
            </label>

            <small className="tracking-note">
                Road routing sends customer and mechanic coordinates
                to an external public routing service.
                Enable only for consenting demo participants.
            </small>

            <NavigationMap
                key={String(routingEnabled)}
                customer={customer}
                mechanic={mechanic}
                location={location}
                routingEnabled={routingEnabled}
            />

        </section>
    );
}

function NavigationMap({
    customer,
    mechanic,
    location,
    routingEnabled
}) {
    const { route, status } = useDrivingRoute(
        customer,
        routingEnabled ? mechanic : null
    );

    const directDistance = mechanic
        ? distance(customer, mechanic)
        : null;

    const nearby =
        directDistance != null &&
        directDistance < 0.03;

    const road = nearby ? null : route;

    const positions = road?.positions ||
        (mechanic && !nearby
            ? [mechanic, customer]
            : []);

    return (
        <>
            <div className="rl-navigation-metrics">

                <div className="rl-navigation-metric">
                    <Route size={19} />
                    <span>
                        {road
                            ? "Estimated road distance"
                            : "Straight-line distance"}
                    </span>

                    <strong>
                        {road
                            ? road.distance.toFixed(2) + " km"
                            : directDistance != null
                                ? directDistance.toFixed(2) + " km"
                                : "--"}
                    </strong>
                </div>

                <div className="rl-navigation-metric">
                    <Clock size={19} />
                    <span>Driving ETA</span>

                    <strong>
                        {nearby
                            ? "Nearby"
                            : road
                                ? road.minutes + " min"
                                : "--"}
                    </strong>
                </div>

                <div className="rl-navigation-metric">
                    <MapPin size={19} />
                    <span>Last GPS update</span>

                    <strong>
                        {location?.recordedAt
                            ? new Date(
                                location.recordedAt
                            ).toLocaleTimeString()
                            : "Waiting"}
                    </strong>
                </div>

            </div>

            <MapContainer
                className="rl-premium-map rl-navigation-map"
                center={customer}
                zoom={15}
                scrollWheelZoom={true}
                style={{
                    height: "460px",
                    width: "100%",
                    marginTop: "16px"
                }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {nearby ? (
                    <Marker
                        position={customer}
                        icon={combinedIcon}
                    >
                        <Popup>
                            Customer and mechanic are within
                            approximately 30 metres.
                            Arrival is not yet confirmed.
                        </Popup>
                    </Marker>
                ) : (
                    <>
                        <Marker
                            position={customer}
                            icon={customerIcon}
                        >
                            <Popup>Customer breakdown location</Popup>
                        </Marker>

                        {mechanic && (
                            <SmoothMechanic position={mechanic} />
                        )}
                    </>
                )}

                {positions.length > 1 && (
                    <>
                        <Polyline
                            positions={positions}
                            pathOptions={{
                                color: "#0f172a",
                                weight: 9,
                                opacity: 0.25
                            }}
                        />

                        <Polyline
                            positions={positions}
                            pathOptions={{
                                color: "#0284c7",
                                weight: 5,
                                opacity: 0.95,
                                dashArray: road ? undefined : "8 10",
                                className: "rl-map-tracking-line"
                            }}
                        />
                    </>
                )}

                <MapControls
                    customer={customer}
                    mechanic={mechanic}
                    route={road?.positions}
                />

            </MapContainer>

            <div className="tracking-map-legend">
                <span>
                    <i className="tracking-customer-dot" />
                    Customer
                </span>

                <span>
                    <i className="tracking-mechanic-dot" />
                    Mechanic
                </span>

                <span>
                    {road ? "Driving route" : "Direct distance"}
                </span>
            </div>

            <div className="rl-route-status">
                {nearby
                    ? "Customer and mechanic locations are close."
                    : !mechanic
                        ? "Waiting for mechanic GPS location."
                        : !routingEnabled
                            ? "Road routing disabled."
                            : status === "loading"
                                ? "Updating driving route..."
                                : status === "fallback"
                                    ? "Routing unavailable. Showing direct distance."
                                    : road
                                        ? "Estimated route updated at " +
                                          new Date(
                                              road.updatedAt
                                          ).toLocaleTimeString()
                                        : "Waiting for driving route."}
            </div>

            <small className="tracking-note">
                {road
                    ? "Routing by OSRM. Estimated duration excludes live traffic. Route refreshes periodically."
                    : "Dashed line is straight-line distance, not a driving route."}
                {" "}GPS accuracy and update delays may vary.
            </small>
        </>
    );
}

export default function LiveTrackingMap({ assignment }) {
    if (assignment.status !== "EN_ROUTE") {
        return (
            <section className="rl-panel">
                <h3>Live Tracking</h3>
                <p>Tracking is not currently active.</p>
            </section>
        );
    }

    return (
        <TrackingContent
            key={assignment.id}
            assignment={assignment}
        />
    );
}
