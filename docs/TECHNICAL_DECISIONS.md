# Technical decisions

## Separate the request from the assignment

A customer can request help without having a mechanic. The request owns discovery and expiry. Once a mechanic accepts, the assignment owns travel, work, communication and confirmation. Keep the two IDs separate in API clients.

## Resolve competing accepts in the database

Two eligible mechanics can receive the same listing. Recheck state inside the acceptance transaction and use a unique assignment constraint as a second safeguard. Locking may cause contention. Keep remote calls outside the locked section and test concurrent transactions on MySQL.

## Use REST for recovery and WebSocket events for freshness

A status notification can arrive before the HTTP response or during a disconnect. Re-read the assignment after reconnecting. Client-side state is a display aid, not an authorization check.

## Distinguish schema changes from feature activation

Flyway V2 creates the payments table even when production payment handlers are disabled. Retain applied migration history. Any approved schema removal requires a separate migration and an explicit data retention decision.

## Keep credentials server-side

Only client-visible configuration belongs in Vite variables. Set signing keys, database credentials and optional gateway credentials in the server environment. Follow the [security policy](../SECURITY.md) for suspected exposures.
