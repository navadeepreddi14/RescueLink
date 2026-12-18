# Development progress

## Verification on 18 December 2026

Source baseline · deployment/free-cloud at `4c5a5e7`, reviewed via the documentation branch at `4eea60d`. The review used a reconstructed text snapshot. Large model binaries and the hero image were outside the build snapshot.

| Check | Result | Limits |
| --- | --- | --- |
| Java 21 compilation and unit tests | 21 passed | Password encoding, JWT, matching and payment signatures |
| Supplemental Maven run | 38 passed including the 21 unit tests | Temporary H2 database in MySQL mode, Hibernate create-drop, Flyway disabled |
| Frontend | Production build succeeded | Large chunk warning. Visual assets and runtime behavior need a browser check. |
| Frontend lint | 23 warnings, no errors reported | Review the React ref and effect warnings before release. |

The H2 run used a temporary test-only dependency and environment overrides. No H2 dependency or schema-generation change is required in production. These results do not validate the MySQL migrations.

## Remaining release checks

- Apply V1 and V2 to isolated MySQL 8, verify constraints and run integration tests.
- Exercise the full workflow in separate customer and mechanic sessions. Test two simultaneous accepts and reconnect behavior.
- Check screenshots and model rendering with the original assets.
- Review all Git objects for secrets, verify third-party terms and confirm the project license before publishing.

See [test scenarios](TESTING.md) and [troubleshooting](ERROR_LOG.md).
