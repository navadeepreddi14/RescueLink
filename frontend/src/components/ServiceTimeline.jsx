import {
    Check,
    ClipboardCheck,
    Navigation,
    MapPin,
    Wrench,
    Receipt,
    CheckCircle2,
    XCircle
} from "lucide-react";

import "../styles/ServiceProgress.css";

const STEPS = [
    {
        status: "ACCEPTED",
        title: "Request Accepted",
        description: "Mechanic assigned successfully",
        icon: ClipboardCheck
    },
    {
        status: "EN_ROUTE",
        title: "Travelling",
        description: "Mechanic is on the way",
        icon: Navigation
    },
    {
        status: "ARRIVED",
        title: "Arrived",
        description: "Mechanic reached the customer",
        icon: MapPin
    },
    {
        status: "IN_PROGRESS",
        title: "Repair in Progress",
        description: "Repair work has started",
        icon: Wrench
    },
    {
        status: "AWAITING_CONFIRMATION",
        title: "Awaiting Confirmation",
        description: "Final charges submitted",
        icon: Receipt
    },
    {
        status: "COMPLETED",
        title: "Completed",
        description: "Service successfully completed",
        icon: CheckCircle2
    }
];

export default function ServiceTimeline({ status }) {

    const currentIndex = STEPS.findIndex(
        step => step.status === status
    );

    if (status === "CANCELLED") {
        return (
            <div className="service-cancelled">
                <XCircle size={24} />
                <strong>This service has been cancelled.</strong>
            </div>
        );
    }

    if (currentIndex < 0) {
        return (
            <div className="service-notice">
                Service status unavailable.
            </div>
        );
    }

    const completedCount = status === "COMPLETED"
        ? STEPS.length
        : currentIndex + 1;

    return (

        <div className="service-timeline">

            <div className="timeline-heading">

                <div>
                    <h3>Service Journey</h3>
                    <p>Follow your roadside assistance progress</p>
                </div>

                <span className="timeline-stage">
                    Stage {completedCount} of {STEPS.length}
                </span>

            </div>

            <div
                className="timeline-progress-track"
                role="progressbar"
                aria-label="Service stage"
                aria-valuemin={0}
                aria-valuemax={6}
                aria-valuenow={completedCount}
            >
                <div
                    style={{
                        width: `${completedCount / STEPS.length * 100}%`
                    }}
                />
            </div>

            {STEPS.map((step, index) => {

                const completed =
                    index < currentIndex ||
                    status === "COMPLETED";

                const current =
                    index === currentIndex &&
                    status !== "COMPLETED";

                const Icon = step.icon;

                return (

                    <div
                        key={step.status}
                        aria-current={current ? "step" : undefined}
                        className={`timeline-step ${
                            completed
                                ? "timeline-completed"
                                : current
                                    ? "timeline-current"
                                    : "timeline-pending"
                        }`}
                    >

                        <div className="timeline-number">

                            {completed
                                ? <Check size={21} />
                                : <Icon size={21} />}

                        </div>

                        <div className="timeline-details">

                            <strong>{step.title}</strong>

                            <p>{step.description}</p>

                        </div>

                        <span className="timeline-label">
                            {completed
                                ? "Done"
                                : current
                                    ? "Current"
                                    : "Pending"}
                        </span>

                    </div>

                );
            })}

        </div>

    );
}