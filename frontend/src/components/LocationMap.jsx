import { useEffect } from "react";

import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    Circle,
    useMap,
    useMapEvents
} from "react-leaflet";

import { customerIcon } from "../utils/mapIcons";

import "../styles/premium/map-theme.css";

import "leaflet/dist/leaflet.css";



function MapController({
    latitude,
    longitude,
    onLocationChange,
    readOnly
}) {

    const map = useMap();

    useEffect(() => {

        map.setView(
            [latitude, longitude],
            map.getZoom()
        );

    }, [latitude, longitude, map]);

    useMapEvents({

        click(event) {

            if (!readOnly && onLocationChange) {

                onLocationChange(
                    Number(event.latlng.lat.toFixed(7)),
                    Number(event.latlng.lng.toFixed(7))
                );
            }
        }
    });

    return null;
}

export default function LocationMap({
    latitude,
    longitude,
    radius = 10,
    onLocationChange,
    readOnly = false
}) {

    const position = [latitude, longitude];

    return (

        <MapContainer
            className="rl-premium-map"

            center={position}

            zoom={12}

            scrollWheelZoom={true}

            style={{
                height: "380px",
                width: "100%",
                borderRadius: "12px",
                zIndex: 0
            }}
        >

            <TileLayer

                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <MapController
                latitude={latitude}
                longitude={longitude}
                onLocationChange={onLocationChange}
                readOnly={readOnly}
            />

            <Marker
                position={position}
                icon={customerIcon}
            >

                <Popup>
                    Assistance Location
                </Popup>

            </Marker>

            <Circle

                center={position}

                radius={Number(radius) * 1000}

                pathOptions={{
                    color: "#3b82f6",
                    fillColor: "#2563eb",
                    fillOpacity: 0.025,
                    opacity: 0.65,
                    weight: 1.5,
                    dashArray: "6 8",
                    className: "rl-map-radius"
                }}
            />

        </MapContainer>
    );
}