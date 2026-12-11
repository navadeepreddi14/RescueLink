import "../styles/ServiceProgress.css";

const STEPS = [

    {
        status: "ACCEPTED",
        title: "Request Accepted",
        description: "Mechanic assigned successfully"
    },

    {
        status: "EN_ROUTE",
        title: "Travelling",
        description: "Mechanic is on the way"
    },

    {
        status: "ARRIVED",
        title: "Arrived",
        description: "Mechanic reached the customer"
    },

    {
        status: "IN_PROGRESS",
        title: "Repair in Progress",
        description: "Repair work has started"
    },

    {
        status: "AWAITING_CONFIRMATION",
        title: "Awaiting Confirmation",
        description: "Final charges submitted"
    },

    {
        status: "COMPLETED",
        title: "Completed",
        description: "Service successfully completed"
    }

];

export default function ServiceTimeline({ status }) {

    const currentIndex = STEPS.findIndex(
        step => step.status === status
    );

    if (status === "CANCELLED") {

        return (
            <div className="service-cancelled">
                This service has been cancelled.
            </div>
        );
    }

    return (

        <div className="service-timeline">

            <h3>Service Progress</h3>

            {STEPS.map((step, index) => {

                const completed =
                    index < currentIndex ||
                    status === "COMPLETED";

                const current =
                    index === currentIndex &&
                    status !== "COMPLETED";

                return (

                    <div

                        key={step.status}

                        className={
                            `timeline-step ${
                                completed
                                    ? "timeline-completed"
                                    : current
                                        ? "timeline-current"
                                        : "timeline-pending"
                            }`
                        }

                    >

                        <div className="timeline-number">

                            {completed ? "✓" : index + 1}

                        </div>

                        <div>

                            <strong>{step.title}</strong>

                            <p>{step.description}</p>

                        </div>

                    </div>
                );
            })}

        </div>
    );
}