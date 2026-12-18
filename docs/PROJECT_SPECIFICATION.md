# RescueLink project specification

A customer requests roadside help and follows one service assignment through completion. The application is a demonstration. It does not dispatch emergency services.

## Actors and boundaries

| Actor | Main actions | Boundary to verify |
| --- | --- | --- |
| Customer | Estimate cost, request assistance, follow progress, confirm work and leave feedback | Cannot read another customer's messages or location history |
| Mechanic | Maintain a profile, share availability, accept work and update progress | Must be approved and eligible to take the job |
| Administrator | Review pending profiles, manage account status and view dashboard data | Public registration cannot grant administrator privileges |

## Lifecycle

A request starts in `SEARCHING`. It can expire or be cancelled before a mechanic takes it. Successful acceptance associates one assignment with the request and changes the request to `ASSIGNED`.

The ordinary assignment path is `ACCEPTED` → `EN_ROUTE` → `ARRIVED` → `IN_PROGRESS` → `AWAITING_CONFIRMATION` → `COMPLETED`. The schema also defines `CANCELLED`. These values describe stored states, not permission to jump between them.

## Acceptance criteria

- Concurrent accepts must leave one assignment per request.
- A stale page must not allow acceptance after expiry.
- Only authorized participants can read chat and location data.
- A reconnecting client can recover the current assignment from the API.
- Production checkout is disabled. Final service charges and online payment are separate concerns.

[API walkthrough](API_DOCUMENTATION.md) · [Verification guide](TESTING.md)
