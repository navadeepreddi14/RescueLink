# RescueLink API guide

Run the backend locally and check it before signing in.

```sh
curl -i http://localhost:8080/api/v1/health
```

The health response should be successful and report UP. For protected routes, send the JWT returned by login as an Authorization bearer token. Use JSON for request bodies. Never put tokens in URLs or commit them to example files.

```sh
# Bash example. Set RESCUELINK_TOKEN locally using a temporary test account.
curl -i -H "Authorization: Bearer $RESCUELINK_TOKEN" http://localhost:8080/api/v1/auth/me
```

## Route map

These selected routes follow the project README. See the corresponding controller and request DTO for required fields and validation. This is a navigation guide, not a generated OpenAPI contract.

| Method | Path | Purpose |
| --- | --- | --- |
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

## Assignment lifecycle

Use the assignment ID for all five PATCH operations under `/api/v1/assignments/{id}/`. In order, the mechanic uses `start-travel`, `arrive`, `start-service` and `complete-work`. The customer uses `confirm-completion`. Refresh the assignment after each change and follow the controller request DTOs for required fields.

## Optional payment routes

PaymentController requires `rescuelink.payment.enabled=true`. Production explicitly disables it. An existing payments table does not imply checkout is active. Standard local setup does not require gateway credentials. Keep any sandbox keys in the server environment only. Do not use real payment data for tests.

## Walk through a service request

1. Sign in as a customer and a mechanic in separate sessions. Check each identity with the current-user endpoint.
2. Use a verified, available mechanic within range. Request an estimate, create a request and keep its request ID.
3. In the mechanic session, list available requests and accept the matching request. Capture the **assignment ID**. The request ID and assignment ID are different identifiers.
4. Retrieve the assignment and its messages as a participant. Follow the service stages in the app until the mechanic submits final charges.
5. As the customer, confirm completion and submit a review. Re-fetch the assignment to check the final state.

## Troubleshooting

- **401** — Check token expiry and the bearer header. Sign in again with a test account.
- **403** — Check the user's role and relationship to this resource.
- **Request no longer available** — Refresh the list. Check expiry and whether another mechanic accepted it before retrying.
- **Timeout after a write** — Read current state before repeating a create or accept operation.

See [verification scenarios](TESTING.md) for negative cases.
