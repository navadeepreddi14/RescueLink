# Technical walkthrough

Use a local demo with fictional records. Explain what was implemented separately from what has been tested.

## Scenario

A driver submits a request. Two mechanics see it at the same time. Show the request in the customer dashboard, accept it from one mechanic session and follow the resulting assignment. Use [the API guide](API_DOCUMENTATION.md) to explain which ID changes hands.

## Questions to prepare

1. **Why two records?** A request can expire without a mechanic. An assignment represents accepted work.
2. **What if both mechanics click accept?** Explain the transactional state check and unique assignment constraint. Demonstrate the result only after a real concurrent test.
3. **What if the browser disconnects?** Explain how a fresh API read restores state after missed WebSocket updates.
4. **How do you protect location data?** Trace authentication, role checks and assignment membership. Show a denied request with synthetic users.
5. **Why does the database include payments?** V2 adds the table. Payment endpoints are disabled in production.

## Evidence to bring

A diagram, one redacted request and response, a passing test report and one known limitation are more useful than unmeasured claims about performance or scale.
