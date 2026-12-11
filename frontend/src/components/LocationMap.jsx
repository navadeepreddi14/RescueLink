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

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIconRetina from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const locationIcon = L.icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIconRetina,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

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
                icon={locationIcon}
            >

                <Popup>
                    Assistance Location
                </Popup>

            </Marker>

            <Circle

                center={position}

                radius={Number(radius) * 1000}

                pathOptions={{
                    color: "#ea580c",
                    fillOpacity: 0.08
                }}
            />

        </MapContainer>
    );
}