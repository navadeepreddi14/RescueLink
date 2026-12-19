![RescueLink — Real-time roadside assistance](.github/readme-banner.svg)

# RescueLink — Real-Time Roadside Assistance Platform

![Java](https://img.shields.io/badge/Java-21-orange?style=for-the-badge)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.10-brightgreen?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge)
![MySQL](https://img.shields.io/badge/MySQL-8.0-blue?style=for-the-badge)
![Security](https://img.shields.io/badge/Security-JWT-red?style=for-the-badge)
![WebSocket](https://img.shields.io/badge/WebSocket-STOMP-purple?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Under%20Testing-yellow?style=for-the-badge)

[Live demo](https://rescuelink-theta.vercel.app/) · [Local setup](#getting-started) · [API guide](docs/API_DOCUMENTATION.md) · [Architecture](docs/ARCHITECTURE.md) · [Database](docs/DATABASE_DESIGN.md) · [Testing](docs/TESTING.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

## Overview

RescueLink is a full-stack roadside assistance platform designed to connect customers experiencing vehicle breakdowns with nearby eligible mechanics.

The platform integrates location-based mechanic discovery, automated price estimation, concurrency-controlled service assignment, real-time communication, live location tracking and service lifecycle management into a single application.

This project demonstrates practical Java full-stack development, backend architecture, database design, authentication, authorization, transaction management and real-time application development.

## Problem Statement

When a vehicle breaks down, customers often struggle to find nearby mechanics, understand service costs, communicate their location and track the progress of assistance.

Traditional roadside assistance coordination can involve multiple phone calls, uncertain arrival times and limited service transparency.

RescueLink addresses these challenges through a centralized, location-aware assistance platform.

## Key Features

### Customer

- Secure registration and authentication.
- Location-based mechanic discovery.
- Roadside assistance request creation.
- Automatic service cost estimation.
- Real-time assignment notifications.
- Live mechanic location tracking.
- Customer-mechanic chat.
- Service progress monitoring.
- Assistance cancellation.
- Final service confirmation.
- Ratings and reviews.
- Service history.

### Mechanic

- Mechanic registration and profile creation.
- Administrative verification.
- Supported vehicle and service configuration.
- Availability and location management.
- Nearby assistance request discovery.
- Concurrency-controlled request acceptance.
- Real-time location sharing.
- Customer communication.
- Service lifecycle updates.
- Final service charge submission.
- Assignment history.

### Administrator

- Dashboard statistics.
- Customer account management.
- Mechanic account management.
- Mechanic profile verification.
- Mechanic approval and rejection.
- Account suspension and reactivation.
- User information updates.
- Soft deletion through account disabling.

## Supported Roadside Services

| Service | Description |
|---|---|
| Tyre Puncture | Flat tyre and puncture assistance |
| Battery Jumpstart | Assistance for weak or discharged batteries |
| Fuel Assistance | Emergency fuel assistance |
| Engine Breakdown | Professional engine inspection |
| Towing | Vehicle transportation assistance |
| Minor Repair | Minor roadside mechanical repairs |

## Technology Stack

| Layer | Technology |
|---|---|
| Programming Language | Java 21 target |
| Backend | Spring Boot 4.0.10 |
| Frontend | React, JavaScript, Vite |
| Database | MySQL 8 |
| ORM | Spring Data JPA, Hibernate |
| Security | Spring Security, JWT, BCrypt |
| Real-Time Communication | WebSocket, STOMP |
| Database Migration | Flyway |
| Maps | Leaflet, OpenStreetMap |
| HTTP Client | Axios |
| Build Tools | Maven, npm |
| Testing | JUnit, Spring Boot Test, MockMvc |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    C[Customer]
    M[Mechanic]
    A[Administrator]

    C --> UI[React Frontend]
    M --> UI
    A --> UI

    UI <-->|REST API| SEC[Spring Security and JWT]
    UI <-->|WebSocket STOMP| WS[WebSocket Layer]

    SEC --> CTRL[REST Controllers]
    CTRL --> BL[Business Service Layer]

    BL --> MATCH[Mechanic Matching Engine]
    BL --> PRICE[Pricing Engine]
    BL --> ASSIGN[Assignment Engine]
    BL --> TRACK[Tracking and Chat]
    BL --> ADMIN[Administration]

    BL --> REPO[Spring Data JPA]
    REPO --> DB[(MySQL Database)]

    BL --> EVENTS[Spring Application Events]
    EVENTS --> WS

    SCHED[Scheduled Background Tasks] --> BL
```

## Database Design

V1 creates seven core tables. V2 adds an eighth table, `payments`, with at most one payment per assignment. The production profile disables the payment endpoints. This setting does not undo the database migration.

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

### Entity Relationship Diagram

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

## Assistance Workflow

```mermaid
flowchart TD
    A[Customer Creates Request] --> B[Find Eligible Mechanics]
    B --> C[Calculate Estimated Cost]
    C --> D[Notify Nearby Mechanics]
    D --> E[Mechanic Accepts Request]
    E --> F[Create Service Assignment]
    F --> G[Mechanic Travels to Customer]
    G --> H[Mechanic Arrives]
    H --> I[Service In Progress]
    I --> J[Submit Final Service Charges]
    J --> K[Customer Confirms Completion]
    K --> L[Customer Submits Review]
```

## Technical Highlights

### Location-Based Matching

The matching engine uses the Haversine formula to calculate geographical distances between customers and mechanics.

Mechanics are filtered using:

- Account status.
- Verification status.
- Availability.
- Supported vehicle types.
- Supported services.
- Service radius.
- Location freshness.
- Existing active assignments.

Eligible mechanics are ranked using distance and customer ratings.

### Concurrency Control

The assignment engine uses transactional operations, pessimistic database locking and database uniqueness constraints to prevent multiple mechanics from accepting the same assistance request.

The implementation also checks mechanic availability and active assignments before creating a new assignment.

A local MySQL check raced two mechanics for one request in 15 runs. Each run produced one assignment and one conflict. See [verification details](docs/DEVELOPMENT_PROGRESS.md).

### Dynamic Pricing

The pricing engine uses the Strategy design pattern and considers:

- Service type.
- Vehicle type.
- Travel distance.
- Base service charges.

Monetary calculations use BigDecimal.

The pricing values are demonstration estimates rather than commercial quotations.

### Real-Time Communication

WebSocket and STOMP support real-time application updates, including:

- Assistance request notifications.
- Mechanic assignment updates.
- Chat messages.
- Location updates.
- Service progress notifications.

### Security

- JWT-based stateless authentication.
- BCrypt password hashing.
- Role-based access control.
- Request validation.
- Resource ownership verification.
- Protected WebSocket communication.
- Account suspension and disabling.
- Environment-based secret configuration.

### Background Processing

Spring scheduling and application events support:

- Automatic assistance request expiration.
- Mechanic location freshness checks.
- Historical location cleanup.
- Asynchronous business event processing.

## Design Patterns and Engineering Concepts

- Strategy Design Pattern.
- Dependency Injection.
- Inversion of Control.
- Layered Architecture.
- Repository Pattern.
- Data Transfer Object Pattern.
- Event-Driven Processing.
- State Transition Validation.
- Transaction Management.
- Pessimistic and Optimistic Locking.
- Centralized Exception Handling.
- RESTful API Design.

## Project Structure

```text
RescueLink/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/rescuelink/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw.cmd
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   └── package.json
├── docs/
├── screenshots/
├── postman/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- JDK 21 or a compatible newer JDK.
- MySQL Server 8.
- Node.js compatible with the frontend Vite version.
- npm.
- Git.

Use [.env.example](.env.example) as a reference. Set backend variables in your shell and keep database credentials out of the frontend. Replace the password placeholder below with a unique local value.

### Database Configuration

Create a local MySQL database and application user.

```sql
CREATE DATABASE rescuelink
CHARACTER SET utf8mb4;

CREATE USER 'rescuelink_app'@'localhost'
IDENTIFIED BY '<replace-with-local-password>';

GRANT ALL PRIVILEGES ON rescuelink.*
TO 'rescuelink_app'@'localhost';
```

Flyway automatically creates the required database schema during application startup.

### Backend Setup — Windows CMD

```cmd
cd backend

set "DB_USERNAME=rescuelink_app"
set "DB_PASSWORD=<replace-with-local-password>"
```

Generate a secure JWT signing secret:

```cmd
for /f "delims=" %i in ('powershell -NoProfile -Command "$b=New-Object byte[] 32; $r=[System.Security.Cryptography.RandomNumberGenerator]::Create(); $r.GetBytes($b); [Convert]::ToBase64String($b)"') do @set "JWT_SECRET=%i"
```

Start the backend:

```cmd
mvnw.cmd spring-boot:run
```

Backend URL: http://localhost:8080

Health endpoint: http://localhost:8080/api/v1/health

### Frontend Setup

Open another terminal:

```cmd
cd frontend
npm install
```

Create a local `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

Start the frontend:

```cmd
npm run dev -- --host localhost --port 5173 --strictPort
```

Application URL: http://localhost:5173

### Administrator Setup

Administrator accounts are created through the backend's configurable initialization mechanism rather than public registration.

Set `ADMIN_FULL_NAME`, `ADMIN_EMAIL`, `ADMIN_PHONE` and `ADMIN_PASSWORD` in the backend environment. Enable `ADMIN_INIT_ENABLED=true` for the initial startup only. After verifying the account, disable initialization and remove the bootstrap password from the environment.

Never commit administrator credentials or JWT secrets to GitHub.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/v1/auth/register | Register user |
| POST | /api/v1/auth/login | Authenticate user |
| GET | /api/v1/auth/me | Current user details |
| POST | /api/v1/mechanics/profile | Create mechanic profile |
| GET | /api/v1/mechanics/nearby | Find nearby mechanics |
| POST | /api/v1/assistance/estimate | Estimate service cost |
| POST | /api/v1/assistance/requests | Create assistance request |
| GET | /api/v1/mechanics/requests | Discover available requests |
| POST | /api/v1/assistance/requests/{id}/accept | Accept request |
| GET | /api/v1/assignments/{id} | Retrieve assignment |
| GET | /api/v1/assignments/{id}/messages | Retrieve chat history |
| PATCH | /api/v1/assignments/{id}/confirm-completion | Confirm completion |
| POST | /api/v1/assignments/{id}/reviews | Submit review |
| GET | /api/v1/admin/users | Manage user accounts |
| GET | /api/v1/admin/dashboard | Retrieve dashboard statistics |

## Testing

Run backend tests:

```cmd
cd backend
mvnw.cmd clean test
```

Build the frontend:

```cmd
cd frontend
npm run build
```

Testing areas include authentication, JWT validation, password encoding, database persistence and mechanic matching.

The local MySQL run passed all 39 Maven tests. Additional checks covered competing accepts and the API workflow from registration through a completed service and review. See the [test guide](docs/TESTING.md) for the scenarios and [verification notes](docs/DEVELOPMENT_PROGRESS.md) for limits.

## Demo

[Open the RescueLink web app](https://rescuelink-theta.vercel.app/). Use synthetic test data and avoid sharing real location details.

## Future Enhancements

- AI-powered roadside assistance chatbot.
- Redis caching.
- Apache Kafka event streaming.
- Docker containerization.
- Enhanced notification delivery.
- Production deployment.
- Advanced analytics.

These enhancements are planned and are not part of the currently verified implementation.

## Project Status

Core application modules have been implemented. The project is currently undergoing testing, security verification and documentation.

This is an educational portfolio project and is not intended to replace professional emergency response services.

## License

Original RescueLink code and documentation are available under the [MIT License](LICENSE). Dependencies and third-party assets retain their own terms.

### Third-party assets

The model files have their own terms. See [vehicle credits](frontend/public/models/vehicles/CREDITS.txt) and [mechanic and workshop credits](frontend/public/models/mechanics/CREDITS.txt) before redistributing assets. Preserve source notices and attribution for the CC BY model.

## Author

**Navadeep Kumar Reddi**

B.Tech — Computer Science and Engineering (Data Science)

Java Full Stack Developer | Spring Boot | React | MySQL

---

Built to demonstrate practical full-stack software engineering and real-world problem-solving.
