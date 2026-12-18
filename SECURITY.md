# Security policy

## Report a problem privately

Contact [Navadeep Kumar Reddi](https://www.linkedin.com/in/reddi-navadeep-kumar-802945272/) by private message. Start with the affected component and a short description. Ask for a secure channel before sending sensitive details. If GitHub shows a **Report a vulnerability** button in the Security tab, you can use that instead.

Please do not open public issues or pull requests containing a vulnerability, access token, database connection string, phone number or precise location.

## What helps reproduce the issue

- Branch and commit, environment and affected user role.
- Expected behavior, observed behavior and the impact on another user.
- Minimal steps using synthetic accounts in your own local environment. Redact headers, logs and screenshots.

## Scope and response

Focus on the current application, including authentication, assignment ownership, location sharing and chat. Do not probe live deployments or access other people's records. There is no guaranteed response time or support window for older revisions.

## Maintainer checklist

1. Reproduce locally with synthetic records and identify affected revisions.
2. Revoke or rotate exposed credentials immediately. Removing a file from the latest commit does not remove earlier copies.
3. Add a regression test for the affected authorization or data boundary. Review logs and error responses for personal data.
4. Verify the fix, coordinate disclosure with the reporter and document any required upgrade steps.
