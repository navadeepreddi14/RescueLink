import { useState } from "react";

import ServiceTimeline from "./ServiceTimeline";

import {

    startTravel,

    arrive,

    startService,

    completeWork

} from "../services/assignmentProgressService";

import "../styles/ServiceProgress.css";

export default function MechanicServiceProgress({

    assignment,

    onUpdated

}) {

    const [busy, setBusy] = useState(false);

    const [error, setError] = useState("");

    const [finalCost, setFinalCost] = useState(
        assignment.estimatedCost ?? ""
    );

    const [serviceNotes, setServiceNotes] =
        useState("");

    async function executeAction(action) {

        if (busy) return;

        setBusy(true);

        setError("");

        try {

            const updated = await action();

            await onUpdated?.(updated);

        } catch (err) {

            setError(

                err.response?.data?.message ||

                err.message ||

                "Unable to update service progress"
            );

        } finally {

            setBusy(false);
        }
    }

    function handleCompleteWork(event) {

        event.preventDefault();

        const amount = Number(finalCost);

        if (

            finalCost === "" ||

            !Number.isFinite(amount) ||

            amount < 0 ||

            amount > 99999999.99

        ) {

            setError("Enter a valid final cost");

            return;
        }

        if (!serviceNotes.trim()) {

            setError("Enter service notes");

            return;
        }

        if (!window.confirm(

            "Submit final charges to the customer?"

        )) {

            return;
        }

        executeAction(() =>

            completeWork(

                assignment.id,

                Number(amount.toFixed(2)),

                serviceNotes.trim()
            )
        );
    }

    return (

        <section className="service-progress-panel">

            <ServiceTimeline status={assignment.status} />

            {error && (

                <div className="service-error">
                    {error}
                </div>

            )}

            {assignment.status === "ACCEPTED" && (

                <button

                    className="service-action"

                    disabled={busy}

                    onClick={() => executeAction(

                        () => startTravel(assignment.id)

                    )}

                >

                    {busy ? "Updating..." : "Start Travel"}

                </button>

            )}

            {assignment.status === "EN_ROUTE" && (

                <button

                    className="service-action"

                    disabled={busy}

                    onClick={() => {

                        if (window.confirm(

                            "Have you reached the customer?"

                        )) {

                            executeAction(

                                () => arrive(assignment.id)

                            );
                        }
                    }}

                >

                    Mark as Arrived

                </button>

            )}

            {assignment.status === "ARRIVED" && (

                <button

                    className="service-action"

                    disabled={busy}

                    onClick={() => executeAction(

                        () => startService(assignment.id)

                    )}

                >

                    Start Repair

                </button>

            )}

            {assignment.status === "IN_PROGRESS" && (

                <form

                    className="service-charge-form"

                    onSubmit={handleCompleteWork}

                >

                    <h3>Complete Repair</h3>

                    <label>

                        Estimated Cost

                        <strong>
                            ₹{assignment.estimatedCost}
                        </strong>

                    </label>

                    <label>

                        Final Service Cost (₹)

                        <input

                            type="number"

                            min="0"

                            max="99999999.99"

                            step="0.01"

                            required

                            value={finalCost}

                            onChange={event =>

                                setFinalCost(
                                    event.target.value
                                )

                            }

                        />

                    </label>

                    <label>

                        Service Notes

                        <textarea

                            rows={4}

                            required

                            maxLength={2000}

                            value={serviceNotes}

                            placeholder="Describe the repair work completed"

                            onChange={event =>

                                setServiceNotes(
                                    event.target.value
                                )

                            }

                        />

                    </label>

                    <button

                        className="service-action"

                        type="submit"

                        disabled={busy}

                    >

                        {busy

                            ? "Submitting..."

                            : "Submit Final Charges"}

                    </button>

                </form>

            )}

            {assignment.status === "AWAITING_CONFIRMATION" && (

                <div className="service-notice">

                    <h4>Waiting for Customer Confirmation</h4>

                    <p>
                        Final cost: ₹{assignment.finalCost}
                    </p>

                    <p>

                        Your availability will be released
                        after customer confirmation.

                    </p>

                </div>

            )}

            {assignment.status === "COMPLETED" && (

                <div className="service-success">

                    Service successfully completed.

                </div>

            )}

        </section>
    );
}