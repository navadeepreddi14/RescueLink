import L from "leaflet";

export const customerIcon = L.divIcon({

    className: "rl-custom-map-icon",

    html: `
        <div class="rl-map-marker rl-map-customer">
            <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            >
                <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/>
                <circle cx="12" cy="10" r="3"/>
            </svg>
        </div>
    `,

    iconSize: [42, 42],
    iconAnchor: [21, 21],
    popupAnchor: [0, -23]
});

export const mechanicIcon = L.divIcon({

    className: "rl-custom-map-icon",

    html: `
        <div class="rl-map-marker rl-map-mechanic">
            <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            >
                <path d="m5 17-2-1V9l2-5h14l2 5v7l-2 1"/>
                <rect x="3" y="9" width="18" height="8" rx="2"/>
                <path d="M5 17v3M19 17v3M7 13h2M15 13h2"/>
            </svg>
        </div>
    `,

    iconSize: [42, 42],
    iconAnchor: [21, 21],
    popupAnchor: [0, -23]
});
