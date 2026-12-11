
import {
    useEffect,
    useRef,
    useState,
    useCallback
} from "react";

import useAuth from "./useAuth";

import {
    createWebSocketClient
} from "../services/websocketService";

export default function useRealtime(onNotification) {

    const { user } = useAuth();

    const clientRef = useRef(null);

    const callbackRef = useRef(onNotification);

    const [connected, setConnected] =
        useState(false);

    const [connectionError, setConnectionError] =
        useState("");

    // UPDATE NOTIFICATION CALLBACK

    useEffect(() => {

        callbackRef.current = onNotification;

    }, [onNotification]);


    // WEBSOCKET CONNECTION MANAGEMENT

    useEffect(() => {

        if (!user?.id || !user?.role) {

            return;
        }

        let active = true;

        const client = createWebSocketClient({

            role: user.role,

            // CONNECTION SUCCESS

            onConnected: () => {

                if (!active) return;

                setConnected(true);

                setConnectionError("");

                callbackRef.current?.({

                    eventType: "CONNECTION_READY"

                });

            },


            // CONNECTION DISCONNECTED

            onDisconnected: () => {

                if (!active) return;

                setConnected(false);

            },


            // RECEIVE NOTIFICATIONS

            onNotification: notification => {

                if (!active) return;

                callbackRef.current?.(notification);

            },


            // CONNECTION ERROR

            onError: message => {

                if (!active) return;

                setConnectionError(message);

            }

        });


        // STORE CLIENT REFERENCE

        clientRef.current = client;


        // ACTIVATE WEBSOCKET

        void client.activate();


        // CLEANUP ON COMPONENT UNMOUNT

        return () => {

            active = false;

            clientRef.current = null;

            setConnected(false);

            void client.deactivate();

        };

    }, [user?.id, user?.role]);


    // PUBLISH CHAT MESSAGES AND LOCATION UPDATES

    const publish = useCallback(

        (destination, payload) => {

            const client = clientRef.current;

            if (!client?.connected) {

                throw new Error(
                    "Real-time connection is unavailable"
                );

            }

            client.publish({

                destination: destination,

                body: JSON.stringify(payload),

                headers: {

                    "content-type": "application/json"

                }

            });

        },

        []

    );


    // RETURN WEBSOCKET STATE AND FUNCTIONS

    return {

        connected,

        connectionError,

        publish

    };

}
