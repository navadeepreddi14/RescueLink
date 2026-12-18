# Troubleshooting and verification log

## Review environment · 18 December 2026

| Symptom | Diagnosis | Action and result |
| --- | --- | --- |
| Maven wrapper could not obtain its distribution | Network configuration differed between command-line clients and the Java runtime. | Used the configured Maven version from Maven Central and the environment trust chain in a temporary Java trust store. Dependency resolution succeeded. |
| Java compilation failed for release 21 | A Java runtime was present without the full compiler toolchain. | Used a complete JDK 21. Check both java -version and javac -version. Compilation succeeded. |
| MySQL stopped during startup | The isolated runner denied creation of the Unix socket. | A loopback TCP-only MySQL 8.0.46 instance ran both Flyway migrations and the Maven suite successfully. |
| Two mechanics could both receive a conflict immediately after sharing their location | MySQL DATETIME rounded some location timestamps into the next second. The matching service correctly rejects future timestamps. | Store the fix at whole-second precision before persistence. Added a regression test at the day boundary and repeated the two-mechanic check. |
| Vite reported a large output chunk | The build completed with a size warning. | Profile the bundle and measure first load before choosing a split point. |

## Reporting a new problem

Include the branch, commit, role, expected result, observed result and smallest reproducible steps. Use synthetic records. Never paste authorization headers, environment dumps, real locations or database credentials. Follow [SECURITY.md](../SECURITY.md) for sensitive reports.
