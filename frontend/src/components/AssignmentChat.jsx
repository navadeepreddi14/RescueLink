import { MessageCircle, Send, Check, CheckCheck, Clock3 } from "lucide-react";
import {
    useEffect,
    useRef,
    useState,
    useCallback
} from "react";

import useAuth from "../hooks/useAuth";
import useRealtime from "../hooks/useRealtime";

import {
    getMessages,
    markMessageAsRead
} from "../services/chatService";

import "../styles/AssignmentChat.css";

export default function AssignmentChat({ assignment }) {

    const { user } = useAuth();

    const assignmentId = assignment.id;

    const [messages, setMessages] = useState([]);

    const [content, setContent] = useState("");

    const [page, setPage] = useState(0);

    const [hasMore, setHasMore] = useState(false);

    const [error, setError] = useState("");

    const [loading, setLoading] = useState(true);

    const [pending, setPending] = useState(null);

    const bottomRef = useRef(null);

    const requestRef = useRef(false);

    const pendingRef = useRef(null);

    const readRef = useRef(new Set());

    const timeoutRef = useRef(null);

    const closed = [
        "COMPLETED",
        "CANCELLED"
    ].includes(assignment.status);

    const mergeMessages = useCallback(incoming => {

        setMessages(previous => {

            const unique = new Map(
                previous.map(message => [
                    message.id,
                    message
                ])
            );

            incoming.forEach(message => {
                unique.set(message.id, message);
            });

            return [...unique.values()].sort(
                (a, b) => a.id - b.id
            );
        });

    }, []);

    const loadMessages = useCallback(
        async (pageNumber = 0) => {

            if (requestRef.current) return;

            requestRef.current = true;

            try {

                const result = await getMessages(
                    assignmentId,
                    pageNumber,
                    30
                );

                const incoming = result.content || [];

                mergeMessages(incoming);

                if (pageNumber > 0) {

                    setPage(pageNumber);

                    setHasMore(!result.last);

                } else if (page === 0) {

                    setHasMore(!result.last);
                }

                const waiting = pendingRef.current;

                if (
                    waiting &&
                    incoming.some(message =>
                        message.senderId === user.id &&
                        message.clientMessageId ===
                            waiting.clientMessageId
                    )
                ) {

                    pendingRef.current = null;

                    setPending(null);

                    clearTimeout(timeoutRef.current);

                    setError("");
                }

                for (const message of incoming) {

                    if (
                        message.receiverId === user.id &&
                        !message.read &&
                        !readRef.current.has(message.id)
                    ) {

                        readRef.current.add(message.id);

                        try {

                            const updated =
                                await markMessageAsRead(
                                    message.id
                                );

                            mergeMessages([updated]);

                        } catch {

                            readRef.current.delete(
                                message.id
                            );
                        }
                    }
                }

            } catch {

                setError(
                    "Unable to load chat messages"
                );

            } finally {

                requestRef.current = false;

                setLoading(false);
            }

        },
        [assignmentId, user.id, page, mergeMessages]
    );

    const { connected, publish } = useRealtime(event => {

        if ([
            "MESSAGE_CREATED",
            "MESSAGE_READ",
            "CONNECTION_READY"
        ].includes(event.eventType)) {

            loadMessages(0);
        }

        if (event.eventType === "CHAT_ERROR") {

            setError(event.message);
        }
    });

    useEffect(() => {

        const firstLoad = window.setTimeout(() => loadMessages(0), 0);

        const interval = setInterval(
            () => loadMessages(0),
            10000
        );

        return () => {
            window.clearTimeout(firstLoad);
            clearInterval(interval);
        };

    }, [loadMessages]);

    useEffect(() => {

        bottomRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

    }, [messages.length]);

    useEffect(() => {

        return () => clearTimeout(timeoutRef.current);

    }, []);

    function publishMessage(payload) {

        try {

            publish("/app/chat.send", payload);

            setError("");

            clearTimeout(timeoutRef.current);

            timeoutRef.current = setTimeout(() => {

                if (pendingRef.current) {

                    setError(
                        "Delivery not confirmed. Retry the same message."
                    );

                    loadMessages(0);
                }

            }, 8000);

        } catch (err) {

            setError(err.message);
        }
    }

    function sendMessage(event) {

        event.preventDefault();

        const text = content.trim();

        if (!text || closed || pendingRef.current) {
            return;
        }

        const payload = {

            assignmentId,

            clientMessageId: crypto.randomUUID(),

            content: text
        };

        pendingRef.current = payload;

        setPending(payload);

        setContent("");

        publishMessage(payload);
    }

    function retryMessage() {

        if (pendingRef.current) {

            publishMessage(pendingRef.current);
        }
    }

    return (

        <section className="assignment-chat">

            <header className="chat-header">

            <div className="chat-person">

                <div className="chat-avatar">
                    <MessageCircle size={24} />
                </div>

                <div>

                    <h3>Private Chat</h3>

                    <small>
                        Assignment #{assignmentId}
                    </small>

                </div>

            </div>

                <span className={
                    connected
                        ? "chat-online"
                        : "chat-offline"
                }>

                    {connected
                        ? "Connected"
                        : "Disconnected"}

                </span>

            </header>

            {error && (
                <div className="chat-error">
                    {error}
                </div>
            )}

            <div
            className="chat-messages"
            role="log"
            aria-label="Assignment messages"
        >

                {hasMore && (

                    <button
                        type="button"
                        className="chat-load"
                        onClick={() =>
                            loadMessages(page + 1)
                        }
                    >
                        Load older messages
                    </button>

                )}

                {loading && (
                    <p>Loading messages...</p>
                )}

                {!loading && messages.length === 0 && (

                    <div className="chat-empty">
            <MessageCircle size={40} />
        

                        <h4>Start a conversation</h4>

                        <p>
                            Communicate with your assigned
                            roadside assistance partner.
                        </p>

                    </div>

                )}

                {messages.map(message => {

                    const mine =
                        message.senderId === user.id;

                    return (

                        <div
                            key={message.id}
                            className={
                                `chat-row ${
                                    mine
                                        ? "chat-mine"
                                        : "chat-other"
                                }`
                            }
                        >

                            <div className="chat-bubble">

                                {!mine && (

                                    <strong>
                                        {message.senderName}
                                    </strong>

                                )}

                                <p>{message.content}</p>

                                <small>

                                    {new Date(
                                        message.sentAt
                                    ).toLocaleTimeString(
                                        [],
                                        {
                                            hour: "2-digit",
                                            minute: "2-digit"
                                        }
                                    )}

                                    {mine && (
            message.read
                ? <CheckCheck
                    size={15}
                    className="chat-read"
                    aria-label="Read"
                  />
                : <Check
                    size={15}
                    aria-label="Sent"
                  />
        )}

                                </small>

                            </div>

                        </div>
                    );
                })}

                {pending && (

                    <div className="chat-row chat-mine">

                        <div className="chat-bubble">

                            <p>{pending.content}</p>

                            <small>
                                <Clock3 size={13} />
        Awaiting confirmation
                            </small>

                            <button
                                type="button"
                                disabled={!connected || closed}
                                onClick={retryMessage}
                            >
                                Retry
                            </button>

                        </div>

                    </div>
                )}

                <div ref={bottomRef} />

            </div>

            <form
                className="chat-input-area"
                onSubmit={sendMessage}
            >

                <input

                    type="text"

                    value={content}

                    maxLength={2000}

                    placeholder={
                        closed
                            ? "Conversation closed"
                            : "Type a message..."
                    }

                    disabled={closed}

                    onChange={event =>
                        setContent(event.target.value)
                    }

                />

                <button

                    type="submit"
        aria-label="Send message"
        title="Send message"
        disabled={
                        !connected ||
                        closed ||
                        !!pending ||
                        !content.trim()
                    }

                >
            <Send size={21} />
        </button>

            </form>

        <div className="chat-privacy">
            Private assignment conversation
        </div>

        </section>
    );
}