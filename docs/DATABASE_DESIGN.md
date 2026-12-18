# Database design

V1 creates seven core tables. V2 adds an eighth table, `payments`, with at most one payment per assignment. The production profile disables the payment endpoints. This setting does not undo the database migration. Flyway also manages migration metadata. Use the versioned SQL migrations as the authority for physical column names, constraints and indexes.

| Table | Responsibility |
|---|---|
| users | User identity, credentials, roles and account status |
| service_provider_profiles | Mechanic profiles, verification and availability |
| assistance_requests | Customer breakdown requests |
| service_assignments | Mechanic assignments and service lifecycle |
| location_updates | Mechanic location tracking |
| messages | Customer-mechanic communication |
| reviews | Customer ratings and feedback |
| payments | Optional payment state, amount, currency and gateway references |

## Relationships

```mermaid
erDiagram
    SERVICE_ASSIGNMENTS ||--o| PAYMENTS : has
USERS ||--o| SERVICE_PROVIDER_PROFILES : has
USERS ||--o{ ASSISTANCE_REQUESTS : creates
ASSISTANCE_REQUESTS ||--o| SERVICE_ASSIGNMENTS : receives
SERVICE_PROVIDER_PROFILES ||--o{ SERVICE_ASSIGNMENTS : handles
SERVICE_ASSIGNMENTS ||--o{ LOCATION_UPDATES : records
SERVICE_PROVIDER_PROFILES ||--o{ LOCATION_UPDATES : provides
SERVICE_ASSIGNMENTS ||--o{ MESSAGES : contains
USERS ||--o{ MESSAGES : sends
USERS ||--o{ MESSAGES : receives
SERVICE_ASSIGNMENTS ||--o| REVIEWS : receives
USERS ||--o{ REVIEWS : writes
SERVICE_PROVIDER_PROFILES ||--o{ REVIEWS : receives
```

## Follow one request

1. A customer account creates an assistance request. An unclaimed request does not yet have an assignment.
2. A verified mechanic is represented by a provider profile linked to a user. On acceptance, a service assignment links the request and provider.
3. The assignment groups location samples and messages. A review refers to the completed service, its customer and the provider.

## Integrity checks

- Lock the request and recheck eligibility within the acceptance transaction. A uniqueness constraint protects the one-assignment-per-request invariant.
- Query chat and tracking records within the authorized assignment. A valid user ID alone does not establish participation.
- Compare expiry times as instants. Validate conversions with clients in two time zones.
- Test both an empty schema and an upgrade from the previous version before releasing a new migration. Add a new migration instead of editing an applied one.

## Local database checks

Run these read-only queries on your development database before troubleshooting a migration.

    SELECT DATABASE(), VERSION();
    SHOW TABLES;
    SHOW CREATE TABLE service_assignments;
    SELECT version, description, success FROM flyway_schema_history ORDER BY installed_rank;

Use the last query with Flyway's default history table name. Avoid exporting user records, messages or location samples into issue reports.
