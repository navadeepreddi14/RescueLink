import { useState } from "react";

import ServiceTimeline from "./ServiceTimeline";

import {

    confirmCompletion

} from "../services/assignmentProgressService";

import "../styles/ServiceProgress.css";

export default function CustomerServiceProgress({

    assignment,

    onUpdated

}) {

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState("");

    async function handleConfirmation() {

        if (busy) return;

        const confirmed = window.confirm(

            `Confirm completed service with final charge ₹${assignment.finalCost}?`

        );

        if (!confirmed) return;

        setBusy(true);

        setError("");

        try {

            const updated = await confirmCompletion(
                assignment.id
            );

            await onUpdated?.(updated);

        } catch (err) {

            setError(

                err.response?.data?.message ||

                "Unable to confirm service completion"
            );

        } finally {

            setBusy(false);
        }
    }

    return (

        <section className="service-progress-panel">

            <ServiceTimeline status={assignment.status} />

            {error && (

                <div className="service-error">

                    {error}

                </div>

            )}

            {assignment.status === "AWAITING_CONFIRMATION" && (

                <div className="service-charge-form">

                    <h3>Confirm Service Completion</h3>

                    <p>

                        Your mechanic has completed the repair.

                        Verify the final service cost before
                        confirming.

                    </p>

                    <div className="charge-summary">

                        <div>

                            <span>Estimated Cost</span>

                            <strong>

                                ₹{assignment.estimatedCost}

                            </strong>

                        </div>

                        <div>

                            <span>Final Service Cost</span>

                            <strong>

                                ₹{assignment.finalCost}

                            </strong>

                        </div>

                    </div>

                    <small>

                        This application records service charges.

                        After confirmation, you can view the completed service in Service History.

                    </small>

                    <button

                        className="service-action"

                        disabled={busy}

                        onClick={handleConfirmation}

                    >

                        {busy

                            ? "Confirming..."

                            : "Confirm Service Completion"}

                    </button>

                </div>

            )}

            {assignment.status === "COMPLETED" && (

                <div className="service-success">

                    Service successfully completed.

                    You can submit a review from service history.

                </div>

            )}

        </section>
    );
}