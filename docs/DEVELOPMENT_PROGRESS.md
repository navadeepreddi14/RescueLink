# Release verification

Local checks on 18 December 2026 used Java 21, MySQL Community Server 8.0.46 and a Vite production build. Test records were synthetic. These findings cover the release candidate, not the hosted deployment.

| Check | Result | Scope |
| --- | --- | --- |
| Flyway | V1 and V2 applied | Empty MySQL database, eight business tables |
| Maven | 39 passed, zero failed or skipped | Authentication, persistence, matching, tokens, password encoding, payment signatures and timestamp precision |
| Concurrent acceptance | 15 of 15 runs passed after the timestamp fix | Additional local harness with separate service transactions for two mechanics |
| API workflow | Passed | Registration, administrator approval, availability, request, acceptance, travel, arrival, work, completion, customer confirmation and review |
| Access control | Unrelated customer received HTTP 404 | Assignment messages were not disclosed |
| Frontend | Production build passed with all 13 GLB models. Oxlint reported no warnings or errors. | Vite still reports a large 3D bundle |
| Chromium | Passed | Customer signup, theme change, session restore, logout and login against the local API |

## Competing mechanics

The initial MySQL check exposed an intermittent failure. A fractional location time could round into the next second in a DATETIME column. Both mechanics then appeared ineligible. RescueLink now discards fractional seconds when assigning the location timestamp. The future-time check remains in force.

The local harness created two eligible mechanics and a fresh request per run. A barrier synchronized the two calls to the assignment service. Each run produced one successful return, one conflict, an assigned request and exactly one additional assignment. These runs and the browser and API exercises are separate from the 39 Maven tests.

## Source and assets

The history scan checked 29 commits through 2ddd78c, including 341 distinct file versions and printable strings from binaries. Git blob hashes matched the source material. The older car model was verified against the credited upstream file. Gitleaks reported no matches. The subsequent verification notes and release changes were also scanned. Pattern scanning cannot rule out every sensitive value.

## Further checks

- Measure initial load on slower devices and profile the 3D bundle before optimizing it.
- Verify live GPS, WebSocket reconnection and mobile layout on physical devices.
- Repeat the [test matrix](TESTING.md) after changes to request expiry, matching or assignment state.

[Configuration and troubleshooting](ERROR_LOG.md) · [Security policy](../SECURITY.md)
