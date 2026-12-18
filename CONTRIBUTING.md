# Contributing to RescueLink

Start with the [architecture](docs/ARCHITECTURE.md), [data model](docs/DATABASE_DESIGN.md) and [API guide](docs/API_DOCUMENTATION.md). For a suspected vulnerability, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## Run locally

1. Use a compatible JDK, MySQL 8, Node.js and npm. Check the Java version in backend/pom.xml and the frontend requirements in frontend/package.json.
2. Follow the [README](README.md) to create the local rescuelink database and a dedicated development account. Keep production credentials out of local shells and test databases.
3. Use [.env.example](.env.example) as a checklist. Export DB_USERNAME, DB_PASSWORD and a fresh JWT_SECRET in the backend shell. Leave admin initialization disabled unless you are explicitly bootstrapping an isolated development account.
4. In backend, run mvnw.cmd spring-boot:run on Windows or ./mvnw spring-boot:run on macOS or Linux. Check http://localhost:8080/api/v1/health before starting the UI.
5. In frontend, put only the VITE_API_BASE_URL line in .env.local. Run npm install and npm run dev. Open the URL printed by Vite.

## Propose a change

- Start a short-lived branch from the agreed target revision. Mention the branch in the pull request when it differs from the default.
- Describe the user-visible problem and the expected behavior. For bugs, include reproducible steps using synthetic accounts.
- Keep authorization and lifecycle rules in the backend. When the API changes, update the corresponding client and documentation.
- Add a new Flyway migration for schema changes. Explain the upgrade path and any impact on existing rows.
- Follow the [verification guide](docs/TESTING.md). Include commands, results and skipped checks in the pull request. Add redacted screenshots for UI changes.
- Review the diff for tokens, passwords, private contact details and precise locations before pushing.

## Review checklist

Can an unrelated user read the record? Can a repeated request create duplicate work? What happens when two mechanics act at once or a client reconnects? Include a regression test when your change affects these cases.
