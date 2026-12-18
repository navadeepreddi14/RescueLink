# Architecture

RescueLink connects a customer requesting roadside help with an available mechanic. Administrators manage access and verification. A request describes the help needed. An assignment records the mechanic who takes responsibility for it.

## How a request travels

```mermaid
sequenceDiagram
    participant UI as React client
    participant API as Spring API
    participant S as Assignment service
    participant DB as Database
    participant WS as WebSocket layer
    UI->>API: Accept request with bearer token
    API->>S: Authenticated mechanic and request ID
    S->>DB: Lock and check the request
    alt Eligible and available
        S->>DB: Record assignment and state change
        S-->>API: Assignment details
        API-->>UI: Response with assignment identity
        S-->>WS: Publish status event
        WS-->>UI: Notify subscribed clients
    else Expired or already taken
        S-->>API: Reject transition
        API-->>UI: Refresh available requests
    end
```

The diagram shows the logical flow. Delivery order between the HTTP response and a notification can vary. Refresh from the API after reconnecting or when a response is uncertain.

## Where changes belong

| Concern | Responsibility |
| --- | --- |
| React views | Collect input, display status and handle loading or retry states. |
| Security and controllers | Authenticate callers, validate request DTOs and return HTTP responses. |
| Services | Enforce ownership, eligibility and valid state transitions. Keep related writes in a transaction. |
| Repositories | Load and persist entities through Spring Data JPA. Use locking where competing updates must be serialized. |
| Flyway | Apply versioned schema changes consistently across environments. |
| WebSocket and STOMP | Deliver live updates to clients. Use persisted state for recovery. |

## What to verify when changing behavior

- **Competing accepts** — Two mechanics can see the same listing. Only one assignment may survive. Test with separate database transactions.
- **Expiry** — Compare the same instant across server and browser time zones. A stale screen cannot extend the request lifetime.
- **Private data** — Check assignment membership before exposing messages or coordinates. Do not rely on hidden UI controls.

[Data model](DATABASE_DESIGN.md) · [API guide](API_DOCUMENTATION.md) · [Test scenarios](TESTING.md)
