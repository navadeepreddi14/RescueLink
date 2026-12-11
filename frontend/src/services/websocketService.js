
import { Client } from "@stomp/stompjs";

import { getToken } from "../utils/tokenStorage";

export function createWebSocketClient({

    role,

    onConnected,

    onDisconnected,

    onNotification,

    onError

}) {

    const client = new Client({

        brokerURL: "ws://localhost:8080/ws",

        reconnectDelay: 5000,

        connectionTimeout: 10000,

        heartbeatIncoming: 0,

        heartbeatOutgoing: 0,

        debug: () => {}

    });

    // JWT AUTHENTICATION BEFORE CONNECT

    client.beforeConnect = async () => {

        const token = getToken();

        if (!token) {

            await client.deactivate();

            return;
        }

        client.connectHeaders = {

            Authorization: `Bearer ${token}`

        };
    };

    // SUBSCRIBE AFTER SUCCESSFUL CONNECTION

    client.onConnect = () => {

        const destinations = [

            "/user/queue/assignment-updates",

            "/user/queue/notifications",

            "/user/queue/errors"

        ];

        // CUSTOMER AND MECHANIC - CHAT MESSAGES

        if (role === "CUSTOMER" || role === "MECHANIC") {

            destinations.push(
                "/user/queue/messages"
            );
        }

        // CUSTOMER - LIVE LOCATION UPDATES

        if (role === "CUSTOMER") {

            destinations.push(
                "/user/queue/location-updates"
            );
        }

        // MECHANIC - ASSISTANCE REQUESTS

        if (role === "MECHANIC") {

            destinations.push(
                "/user/queue/assistance-requests"
            );
        }

        // REGISTER ALL SUBSCRIPTIONS

        destinations.forEach(destination => {

            client.subscribe(destination, frame => {

                try {

                    const notification =
                        JSON.parse(frame.body);

                    onNotification?.(notification);

                } catch {

                    onError?.(
                        "Invalid real-time notification"
                    );
                }
            });
        });

        onConnected?.();
    };

    // WEBSOCKET DISCONNECTED

    client.onWebSocketClose = () => {

        onDisconnected?.();
    };

    // WEBSOCKET ERROR

    client.onWebSocketError = () => {

        onError?.(
            "WebSocket connection error"
        );
    };

    // STOMP ERROR

    client.onStompError = frame => {

        onError?.(
            frame.headers.message ||
            "STOMP connection error"
        );

        void client.deactivate();
    };

    return client;
}
