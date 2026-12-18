# Development progress

## Verification on 18 December 2026

Reviewed revision `2ddd78c` on `docs/open-source-readiness`, based on `deployment/free-cloud` at `4c5a5e7`. The current snapshot was checked against Git blob hashes. The production frontend build included the hero image and all 13 GLB model files.

| Check | Result | Limits |
| --- | --- | --- |
| Java 21 compilation and unit tests | 21 passed | Password encoding, JWT, matching and payment signatures |
| Supplemental Maven run | 38 passed including the 21 unit tests | Temporary H2 database in MySQL mode, Hibernate create-drop, Flyway disabled |
| Frontend | Production build succeeded | Large chunk warning. Visual assets and runtime behavior need a browser check. |
| Frontend lint | 23 warnings, no errors reported | Review the React ref and effect warnings before release. |

The H2 run used a temporary test-only dependency and environment overrides. No H2 dependency or schema-generation change is required in production. These results do not validate the MySQL migrations.

## Additional checks on 18 December 2026

- **MySQL 8.0.46** — Executed V1 and V2 SQL in order during initialization of a disposable local database. Verified that all eight application tables were created. With synthetic rows, a second assignment for one request and a second payment for one assignment were both ignored under INSERT IGNORE. Counts remained one. This checked schema constraints without a running application or Flyway.
- **Concurrent acceptance** — A temporary H2 test synchronized two eligible mechanics at a barrier and called the Spring assignment service in separate transactions. In five runs, exactly one call succeeded and one returned a conflict (409). Each run created one assignment and left the request assigned. This exercise is separate from the 38-test run and does not establish MySQL locking behavior.
- **History review** — Gitleaks 8.30.1 found no matches in the messages and 341 distinct file versions reachable through the 29 reviewed commits. Binary files were checked for printable strings. One older model was retrieved from its credited source and matched the historical Git blob hash. This is a point-in-time scan. It cannot rule out all sensitive data or cover unreachable objects.
- **Frontend** — The full-asset production build and lint command exited successfully. Review the 23 lint warnings and large chunk warning separately.

## Remaining release checks

- Run Spring Boot with Flyway against a disposable MySQL 8 instance. The review environment denied MySQL Unix socket creation.
- Exercise the full workflow in separate customer and mechanic sessions. Test two simultaneous accepts and reconnect behavior.
- Check screenshots and model rendering with the original assets.
- Recheck any new changes, preserve third-party attribution and confirm the project license before publishing.

See [test scenarios](TESTING.md) and [troubleshooting](ERROR_LOG.md).
