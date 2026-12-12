import { Navigation } from "lucide-react";
import "../styles/premium/tracking.css";
import { useEffect, useState } from "react";

import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    Polyline,
    useMap
} from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import useRealtime from "../hooks/useRealtime";

import {
    getLatestLocation
} from "../services/trackingService";

const customerIcon = L.divIcon({

    className: "rescuelink-map-icon",

    html: `
        <div style="
            background:#2563eb;
            color:white;
            border:3px solid white;
            border-radius:50%;
            width:36px;
            height:36px;
            display:grid;
            place-items:center;
            font-weight:bold;
        ">C</div>
    `,

    iconSize: [36, 36],

    iconAnchor: [18, 18]

});

const mechanicIcon = L.divIcon({

    className: "rescuelink-map-icon",

    html: `
        <div style="
            background:#059669;
            color:white;
            border:3px solid white;
            border-radius:50%;
            width:36px;
            height:36px;
            display:grid;
            place-items:center;
            font-weight:bold;
        ">M</div>
    `,

    iconSize: [36, 36],

    iconAnchor: [18, 18]

});

function FitMap({ customer, mechanic }) {

    const map = useMap();

    useEffect(() => {

        if (mechanic) {

            map.fitBounds(
                [customer, mechanic],
                {
                    padding: [60, 60],
                    maxZoom: 16
                }
            );

        } else {

            map.setView(customer, 14);
        }

    }, [
        map,
        customer[0],
        customer[1],
        mechanic?.[0],
        mechanic?.[1]
    ]);

    return null;
}

function calculateDistance(a, b) {

    const radians = degrees =>
        degrees * Math.PI / 180;

    const dLat = radians(b[0] - a[0]);

    const dLng = radians(b[1] - a[1]);

    const value =

        Math.sin(dLat / 2) ** 2 +

        Math.cos(radians(a[0])) *

        Math.cos(radians(b[0])) *

        Math.sin(dLng / 2) ** 2;

    return 6371.0088 * 2 *

        Math.asin(
            Math.sqrt(Math.min(1, value))
        );
}

export default function LiveTrackingMap({ assignment }) {

    const [location, setLocation] = useState(null);

    const [error, setError] = useState("");

  const trackingAllowed =
    assignment.status === "EN_ROUTE";

    const customer = [

        Number(assignment.latitude),

        Number(assignment.longitude)

    ];

    async function refreshLocation() {

        if (!trackingAllowed) return;

        try {

            const result = await getLatestLocation(
                assignment.id
            );

            setLocation(result);

            setError("");

        } catch (err) {

            if (err.response?.status === 409) {

                setLocation(null);

                setError("Live tracking has ended.");

            } else {

                setError(
                    "Unable to load mechanic location"
                );
            }
        }
    }

    const { connected } = useRealtime(event => {

        if (
            event.eventType === "CONNECTION_READY" ||

            (
                event.eventType === "LOCATION_UPDATED" &&
                event.referenceId === assignment.id
            )
        ) {

            refreshLocation();
        }
    });

    useEffect(() => {

        if (!trackingAllowed) {

            setLocation(null);

            return;
        }

        refreshLocation();

        const interval = setInterval(
            refreshLocation,
            10000
        );

        return () => clearInterval(interval);

    }, [assignment.id, trackingAllowed]);

    if (!trackingAllowed) {

        return (

            <section className="rl-panel">

                <h3>Live Tracking</h3>

                <p>
                    Tracking is no longer active.
                </p>

            </section>
        );
    }

    const mechanic = location

        ? [
            Number(location.latitude),
            Number(location.longitude)
        ]

        : null;

    return (

        <section
            className="rl-panel tracking-panel"
            style={{ marginTop: 24 }}
        >

            <div className="tracking-heading">

            <div className="tracking-heading-icon">
                <Navigation size={24} />
            </div>

            <div>
                <h3>Live Mechanic Tracking</h3>
                <p>Follow the latest reported mechanic location</p>
            </div>

        </div>

            <p>

                {connected
                    ? "Real-time connection active"
                    : "Using periodic location refresh"}

            </p>

            {error && <p className="tracking-error" role="alert">{error}</p>}

            <div className="tracking-metrics">

            <div className="tracking-metric">

                <span>Straight-line distance</span>

                <strong>
                    {mechanic
                        ? calculateDistance(customer, mechanic).toFixed(2) + " km"
                        : "--"}
                </strong>

                <small>Not driving distance</small>

            </div>

            <div className="tracking-metric">

                <span>Latest reported location</span>

                <strong className="tracking-date">
                    {location
                        ? new Date(location.recordedAt).toLocaleString()
                        : "Waiting for location"}
                </strong>

                <small>
                    {connected
                        ? "WebSocket connected"
                        : "Periodic refresh"}
                </small>

            </div>

        </div>

            <MapContainer

                center={customer}

                zoom={14}

                style={{
                    height: "380px",
                    width: "100%",
                    marginTop: "16px",
                    borderRadius: "12px"
                }}

            >

                <TileLayer

                    attribution={
                        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    }

                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"

                />

                <Marker
                    position={customer}
                    icon={customerIcon}
                >

                    <Popup>Customer location</Popup>

                </Marker>

                {mechanic && (

                    <>

                        <Marker

                            position={mechanic}

                            icon={mechanicIcon}

                        >

                            <Popup>

                                Mechanic location

                            </Popup>

                        </Marker>

                        <Polyline

                            positions={[
                                mechanic,
                                customer
                            ]}

                            pathOptions={{

                                color: "#2563eb",

                                dashArray: "8 10",

                                weight: 3

                            }}

                        />

                    </>

                )}

                <FitMap

                    customer={customer}

                    mechanic={mechanic}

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

        </div>

        <small className="tracking-note">
            Dashed line represents straight-line distance,
            not a driving route. Location may be delayed.
        </small>

        </section>
    );
}