# \# RescueLink — Real-Time Roadside Assistance Platform

# 

# !\[Java](https://img.shields.io/badge/Java-21-orange)

# !\[Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.10-brightgreen)

# !\[React](https://img.shields.io/badge/React-19-blue)

# !\[MySQL](https://img.shields.io/badge/MySQL-8.0-blue)

# !\[Security](https://img.shields.io/badge/Security-JWT-red)

# !\[WebSocket](https://img.shields.io/badge/WebSocket-STOMP-purple)

# !\[Status](https://img.shields.io/badge/Status-Under%20Testing-yellow)

# 

# \## Overview

# 

# RescueLink is a full-stack roadside assistance platform designed to connect customers experiencing vehicle breakdowns with nearby eligible mechanics.

# 

# The platform integrates location-based mechanic discovery, automated price estimation, concurrency-controlled service assignment, real-time communication, live location tracking and service lifecycle management into a single application.

# 

# This project demonstrates practical Java full-stack development, backend architecture, database design, authentication, authorization, transaction management and real-time application development.

# 

# \## Problem Statement

# 

# When a vehicle breaks down, customers often struggle to find nearby mechanics, understand service costs, communicate their location and track the progress of assistance.

# 

# Traditional roadside assistance coordination can involve multiple phone calls, uncertain arrival times and limited service transparency.

# 

# RescueLink addresses these challenges through a centralized, location-aware assistance platform.

# 

# \## Key Features

# 

# \### Customer

# 

# \- Secure registration and authentication.

# \- Location-based mechanic discovery.

# \- Roadside assistance request creation.

# \- Automatic service cost estimation.

# \- Real-time assignment notifications.

# \- Live mechanic location tracking.

# \- Customer-mechanic chat.

# \- Service progress monitoring.

# \- Assistance cancellation.

# \- Final service confirmation.

# \- Ratings and reviews.

# \- Service history.

# 

# \### Mechanic

# 

# \- Mechanic registration and profile creation.

# \- Administrative verification.

# \- Supported vehicle and service configuration.

# \- Availability and location management.

# \- Nearby assistance request discovery.

# \- Concurrency-controlled request acceptance.

# \- Real-time location sharing.

# \- Customer communication.

# \- Service lifecycle updates.

# \- Final service charge submission.

# \- Assignment history.

# 

# \### Administrator

# 

# \- Dashboard statistics.

# \- Customer account management.

# \- Mechanic account management.

# \- Mechanic profile verification.

# \- Mechanic approval and rejection.

# \- Account suspension and reactivation.

# \- User information updates.

# \- Soft deletion through account disabling.

# 

# \## Supported Roadside Services

# 

# | Service | Description |

# |---|---|

# | Tyre Puncture | Flat tyre and puncture assistance |

# | Battery Jumpstart | Assistance for weak or discharged batteries |

# | Fuel Assistance | Emergency fuel assistance |

# | Engine Breakdown | Professional engine inspection |

# | Towing | Vehicle transportation assistance |

# | Minor Repair | Minor roadside mechanical repairs |

# 

# \## Technology Stack

# 

# | Layer | Technology |

# |---|---|

# | Programming Language | Java 21 target |

# | Backend | Spring Boot 4.0.10 |

# | Frontend | React, JavaScript, Vite |

# | Database | MySQL 8 |

# | ORM | Spring Data JPA, Hibernate |

# | Security | Spring Security, JWT, BCrypt |

# | Real-Time Communication | WebSocket, STOMP |

# | Database Migration | Flyway |

# | Maps | Leaflet, OpenStreetMap |

# | HTTP Client | Axios |

# | Build Tools | Maven, npm |

# | Testing | JUnit, Spring Boot Test, MockMvc |

# | Version Control | Git, GitHub |

# 

# \## System Architecture

# 

# ```mermaid

# flowchart TD

# &#x20;   C\[Customer]

# &#x20;   M\[Mechanic]

# &#x20;   A\[Administrator]

# 

# &#x20;   C --> UI\[React Frontend]

# &#x20;   M --> UI

# &#x20;   A --> UI

# 

# &#x20;   UI <-->|REST API| SEC\[Spring Security and JWT]

# &#x20;   UI <-->|WebSocket STOMP| WS\[WebSocket Layer]

# 

# &#x20;   SEC --> CTRL\[REST Controllers]

# &#x20;   CTRL --> BL\[Business Service Layer]

# 

# &#x20;   BL --> MATCH\[Mechanic Matching Engine]

# &#x20;   BL --> PRICE\[Pricing Engine]

# &#x20;   BL --> ASSIGN\[Assignment Engine]

# &#x20;   BL --> TRACK\[Tracking and Chat]

# &#x20;   BL --> ADMIN\[Administration]

# 

# &#x20;   BL --> REPO\[Spring Data JPA]

# &#x20;   REPO --> DB\[(MySQL Database)]

# 

# &#x20;   BL --> EVENTS\[Spring Application Events]

# &#x20;   EVENTS --> WS

# 

# &#x20;   SCHED\[Scheduled Background Tasks] --> BL

# ```

# 

# \## Database Design

# 

# The application uses seven core business tables.

# 

# | Table | Responsibility |

# |---|---|

# | users | User identity, credentials, roles and account status |

# | service\_provider\_profiles | Mechanic profiles, verification and availability |

# | assistance\_requests | Customer breakdown requests |

# | service\_assignments | Mechanic assignments and service lifecycle |

# | location\_updates | Mechanic location tracking |

# | messages | Customer-mechanic communication |

# | reviews | Customer ratings and feedback |

# 

# \### Entity Relationship Diagram

# 

# ```mermaid

# erDiagram

# &#x20;   USERS ||--o| SERVICE\_PROVIDER\_PROFILES : has

# &#x20;   USERS ||--o{ ASSISTANCE\_REQUESTS : creates

# &#x20;   ASSISTANCE\_REQUESTS ||--o| SERVICE\_ASSIGNMENTS : receives

# &#x20;   SERVICE\_PROVIDER\_PROFILES ||--o{ SERVICE\_ASSIGNMENTS : handles

# &#x20;   SERVICE\_ASSIGNMENTS ||--o{ LOCATION\_UPDATES : records

# &#x20;   SERVICE\_PROVIDER\_PROFILES ||--o{ LOCATION\_UPDATES : provides

# &#x20;   SERVICE\_ASSIGNMENTS ||--o{ MESSAGES : contains

# &#x20;   USERS ||--o{ MESSAGES : sends

# &#x20;   USERS ||--o{ MESSAGES : receives

# &#x20;   SERVICE\_ASSIGNMENTS ||--o| REVIEWS : receives

# &#x20;   USERS ||--o{ REVIEWS : writes

# &#x20;   SERVICE\_PROVIDER\_PROFILES ||--o{ REVIEWS : receives

# ```

# 

# \## Assistance Workflow

# 

# ```mermaid

# flowchart TD

# &#x20;   A\[Customer Creates Request] --> B\[Find Eligible Mechanics]

# &#x20;   B --> C\[Calculate Estimated Cost]

# &#x20;   C --> D\[Notify Nearby Mechanics]

# &#x20;   D --> E\[Mechanic Accepts Request]

# &#x20;   E --> F\[Create Service Assignment]

# &#x20;   F --> G\[Mechanic Travels to Customer]

# &#x20;   G --> H\[Mechanic Arrives]

# &#x20;   H --> I\[Service In Progress]

# &#x20;   I --> J\[Submit Final Service Charges]

# &#x20;   J --> K\[Customer Confirms Completion]

# &#x20;   K --> L\[Customer Submits Review]

# ```

# 

# \## Technical Highlights

# 

# \### Location-Based Matching

# 

# The matching engine uses the Haversine formula to calculate geographical distances between customers and mechanics.

# 

# Mechanics are filtered using:

# 

# \- Account status.

# \- Verification status.

# \- Availability.

# \- Supported vehicle types.

# \- Supported services.

# \- Service radius.

# \- Location freshness.

# \- Existing active assignments.

# 

# Eligible mechanics are ranked using distance and customer ratings.

# 

# \### Concurrency Control

# 

# The assignment engine uses transactional operations, pessimistic database locking and database uniqueness constraints to prevent multiple mechanics from accepting the same assistance request.

# 

# The implementation also checks mechanic availability and active assignments before creating a new assignment.

# 

# Concurrent execution scenarios require dedicated integration testing.

# 

# \### Dynamic Pricing

# 

# The pricing engine uses the Strategy design pattern and considers:

# 

# \- Service type.

# \- Vehicle type.

# \- Travel distance.

# \- Base service charges.

# 

# Monetary calculations use BigDecimal.

# 

# The pricing values are demonstration estimates rather than commercial quotations.

# 

# \### Real-Time Communication

# 

# WebSocket and STOMP support real-time application updates, including:

# 

# \- Assistance request notifications.

# \- Mechanic assignment updates.

# \- Chat messages.

# \- Location updates.

# \- Service progress notifications.

# 

# \### Security

# 

# \- JWT-based stateless authentication.

# \- BCrypt password hashing.

# \- Role-based access control.

# \- Request validation.

# \- Resource ownership verification.

# \- Protected WebSocket communication.

# \- Account suspension and disabling.

# \- Environment-based secret configuration.

# 

# \### Background Processing

# 

# Spring scheduling and application events support:

# 

# \- Automatic assistance request expiration.

# \- Mechanic location freshness checks.

# \- Historical location cleanup.

# \- Asynchronous business event processing.

# 

# \## Design Patterns and Engineering Concepts

# 

# \- Strategy Design Pattern.

# \- Dependency Injection.

# \- Inversion of Control.

# \- Layered Architecture.

# \- Repository Pattern.

# \- Data Transfer Object Pattern.

# \- Event-Driven Processing.

# \- State Transition Validation.

# \- Transaction Management.

# \- Pessimistic and Optimistic Locking.

# \- Centralized Exception Handling.

# \- RESTful API Design.

# 

# \## Project Structure

# 

# ```text

# RescueLink/

# ├── backend/

# │   ├── src/

# │   │   ├── main/

# │   │   │   ├── java/com/rescuelink/

# │   │   │   └── resources/

# │   │   └── test/

# │   ├── pom.xml

# │   └── mvnw.cmd

# ├── frontend/

# │   ├── src/

# │   │   ├── api/

# │   │   ├── components/

# │   │   ├── context/

# │   │   ├── hooks/

# │   │   ├── layouts/

# │   │   ├── pages/

# │   │   ├── routes/

# │   │   ├── services/

# │   │   ├── styles/

# │   │   └── utils/

# │   └── package.json

# ├── docs/

# ├── screenshots/

# ├── postman/

# ├── .gitignore

# └── README.md

# ```

# 

# \## Getting Started

# 

# \### Prerequisites

# 

# \- JDK 21 or a compatible newer JDK.

# \- MySQL Server 8.

# \- Node.js compatible with the frontend Vite version.

# \- npm.

# \- Git.

# 

# \### Database Configuration

# 

# Create a local MySQL database and application user.

# 

# ```sql

# CREATE DATABASE rescuelink

# CHARACTER SET utf8mb4;

# 

# CREATE USER 'rescuelink\_app'@'localhost'

# IDENTIFIED BY 'YOUR\_STRONG\_PASSWORD';

# 

# GRANT ALL PRIVILEGES ON rescuelink.\*

# TO 'rescuelink\_app'@'localhost';

# ```

# 

# Flyway automatically creates the required database schema during application startup.

# 

# \### Backend Setup — Windows CMD

# 

# ```cmd

# cd backend

# 

# set "DB\_USERNAME=rescuelink\_app"

# set "DB\_PASSWORD=YOUR\_DATABASE\_PASSWORD"

# ```

# 

# Generate a secure JWT signing secret:

# 

# ```cmd

# for /f "delims=" %i in ('powershell -NoProfile -Command "$b=New-Object byte\[] 32; $r=\[System.Security.Cryptography.RandomNumberGenerator]::Create(); $r.GetBytes($b); \[Convert]::ToBase64String($b)"') do @set "JWT\_SECRET=%i"

# ```

# 

# Start the backend:

# 

# ```cmd

# mvnw.cmd spring-boot:run

# ```

# 

# Backend URL: http://localhost:8080

# 

# Health endpoint: http://localhost:8080/api/v1/health

# 

# \### Frontend Setup

# 

# Open another terminal:

# 

# ```cmd

# cd frontend

# npm install

# ```

# 

# Create a local `.env` file:

# 

# ```env

# VITE\_API\_BASE\_URL=http://localhost:8080/api/v1

# ```

# 

# Start the frontend:

# 

# ```cmd

# npm run dev -- --host localhost --port 5173 --strictPort

# ```

# 

# Application URL: http://localhost:5173

# 

# \### Administrator Setup

# 

# Administrator accounts are created through the backend's configurable initialization mechanism rather than public registration.

# 

# Configure the administrator initialization environment variables securely before starting the backend.

# 

# Never commit administrator credentials or JWT secrets to GitHub.

# 

# \## API Overview

# 

# | Method | Endpoint | Purpose |

# |---|---|---|

# | POST | /api/v1/auth/register | Register user |

# | POST | /api/v1/auth/login | Authenticate user |

# | GET | /api/v1/auth/me | Current user details |

# | POST | /api/v1/mechanics/profile | Create mechanic profile |

# | GET | /api/v1/mechanics/nearby | Find nearby mechanics |

# | POST | /api/v1/assistance/estimate | Estimate service cost |

# | POST | /api/v1/assistance/requests | Create assistance request |

# | GET | /api/v1/mechanics/requests | Discover available requests |

# | POST | /api/v1/assistance/requests/{id}/accept | Accept request |

# | GET | /api/v1/assignments/{id} | Retrieve assignment |

# | GET | /api/v1/assignments/{id}/messages | Retrieve chat history |

# | PATCH | /api/v1/assignments/{id}/confirm-completion | Confirm completion |

# | POST | /api/v1/assignments/{id}/reviews | Submit review |

# | GET | /api/v1/admin/users | Manage user accounts |

# | GET | /api/v1/admin/dashboard | Retrieve dashboard statistics |

# 

# \## Testing

# 

# Run backend tests:

# 

# ```cmd

# cd backend

# mvnw.cmd clean test

# ```

# 

# Build the frontend:

# 

# ```cmd

# cd frontend

# npm run build

# ```

# 

# Testing areas include authentication, JWT validation, password encoding, database persistence and mechanic matching.

# 

# The latest full regression suite and complete end-to-end workflow verification are pending.

# 

# \## Screenshots

# 

# Application screenshots will be added after final workflow verification.

# 

# \## Future Enhancements

# 

# \- AI-powered roadside assistance chatbot.

# \- Redis caching.

# \- Apache Kafka event streaming.

# \- Docker containerization.

# \- Enhanced notification delivery.

# \- Production deployment.

# \- Advanced analytics.

# 

# These enhancements are planned and are not part of the currently verified implementation.

# 

# \## Project Status

# 

# Core application modules have been implemented. The project is currently undergoing testing, security verification and documentation.

# 

# This is an educational portfolio project and is not intended to replace professional emergency response services.

# 

# \## Author

# 

# \*\*Navadeep Kumar Reddi\*\*

# 

# B.Tech — Computer Science and Engineering (Data Science)

# 

# Java Full Stack Developer | Spring Boot | React | MySQL

# 

# \---

# 

# Built to demonstrate practical full-stack software engineering and real-world problem-solving.

