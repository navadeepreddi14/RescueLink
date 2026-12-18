# Verification guide

Use an isolated MySQL database and synthetic identities. Do not run tests against production. This document is a test plan. Check the run output before claiming a pass.

## Local checks

Set the backend variables described in [the environment template](../.env.example). Check the active database and profile before running the Maven wrapper. From the repository root on Windows CMD run the following.

    cd backend
    mvnw.cmd clean test
    cd ../frontend
    npm install
    npm run build

On macOS or Linux use ./mvnw clean test in the backend directory. Inspect the Maven test summary for failures and skipped tests. A successful frontend build proves compilation only.

## Workflow checks

Prepare one customer, two verified available mechanics within range, an unrelated customer and an administrator. Use separate browser sessions. Record IDs with synthetic data only.

| Scenario | Action | Expected result |
| --- | --- | --- |
| Identity | Call the current-user endpoint with a valid token and then without one. | Only the authenticated call returns user details. |
| Role boundary | Open the admin dashboard as a customer and as an admin. | Only the admin receives dashboard data. |
| Matching | Create a request, then compare available and unavailable mechanic views. | Only eligible mechanics can accept. |
| Concurrent acceptance | Submit two accepts for a fresh request at the same time from separate mechanics. | One succeeds. Verify exactly one assignment in the database. |
| Expiry | Leave a request open past expiry in two browser time zones. Attempt acceptance and refresh. | The expired request cannot be assigned in either session. |
| Privacy | Request assignment messages and location as the unrelated customer. | No private data is returned. |
| Reconnect | Disconnect one client while status changes. Reconnect and fetch the assignment. | Both clients agree with persisted state. |
| Completion | Progress service, submit charges, confirm as customer and submit a review. Retry completion. | The final state is consistent. A retry creates no duplicate service. |

## Record results

Include the commit, runtime versions, database engine, steps, expected and actual behavior, and pass, fail or skipped status. Redact tokens, contact details and map coordinates. Clean up test records only in the isolated test environment.
