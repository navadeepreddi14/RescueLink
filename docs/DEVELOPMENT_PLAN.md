# Development plan

## Before a public release

1. Compare the intended branch with main. Verify all changes in an isolated environment and identify deployment triggers.
2. Run the [test matrix](TESTING.md) on MySQL, including two competing mechanics, an expired request and a client reconnect. Capture build output and skipped tests.
3. Review tracked history, user data and asset credits. Rotate any exposed credentials. Record the owner's licensing decision.
4. Capture screenshots using synthetic users. Exclude real coordinates, contact information and browser credentials.

## After the baseline is verified

- Measure login and initial dashboard latency separately. Compare cold and warm starts.
- Review frontend chunk sizes and load 3D scenes only where needed. Confirm a usable fallback for low-powered devices.
- Investigate React ref and effect warnings. Recheck map cleanup and reconnect behavior after changes.

These are proposed tasks. No change to payment activation, hosting or database retention is implied.
