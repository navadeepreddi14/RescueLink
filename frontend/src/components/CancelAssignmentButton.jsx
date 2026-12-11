import { useState } from "react";

import {
    cancelAssistanceRequest
} from "../services/assistanceService";

import "../styles/ServiceProgress.css";

const CANCELLABLE = [
    "ACCEPTED",
    "EN_ROUTE",
    "ARRIVED"
];

export default function CancelAssignmentButton({
    assignment,
    onCancelled
}) {

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState("");

    const [reason, setReason] = useState("");

    const [expanded, setExpanded] = useState(false);

    const allowed = CANCELLABLE.includes(
        assignment.status
    );

    async function handleCancel(event) {

        event.preventDefault();

        if (busy || !reason.trim() || !allowed) {
            return;
        }

        if (!window.confirm(
            "Are you sure you want to cancel this service?"
        )) {
            return;
        }

        setBusy(true);

        setError("");

        try {

            await cancelAssistanceRequest(
                assignment.requestId,
                reason.trim()
            );

            await onCancelled?.();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to cancel service"
            );

        } finally {

            setBusy(false);
        }
    }

    if (!allowed) {
        return null;
    }

    return (

        <section className="service-progress-panel">

            <h3>Cancel Assistance</h3>

            <p>
                You can cancel this service before
                repair work starts.
            </p>

            {!expanded && (

                <button
                    type="button"
                    className="service-secondary"
                    onClick={() => setExpanded(true)}
                >
                    Cancel Assistance
                </button>

            )}

            {expanded && (

                <form
                    className="service-charge-form"
                    onSubmit={handleCancel}
                >

                    <label>

                        Cancellation Reason

                        <textarea
                            rows={3}
                            required
                            maxLength={255}
                            value={reason}
                            disabled={busy}
                            placeholder="Enter cancellation reason"
                            onChange={event =>
                                setReason(event.target.value)
                            }
                        />

                    </label>

                    {error && (

                        <div className="service-error">
                            {error}
                        </div>

                    )}

                    <button
                        type="submit"
                        className="service-action"
                        disabled={busy || !reason.trim()}
                    >
                        {busy
                            ? "Cancelling..."
                            : "Confirm Cancellation"}
                    </button>

                    <button
                        type="button"
                        className="service-secondary"
                        disabled={busy}
                        onClick={() => setExpanded(false)}
                    >
                        Keep Service
                    </button>

                </form>

            )}

        </section>
    );
}