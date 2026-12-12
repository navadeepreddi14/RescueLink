import {
    Bike,
    CarFront,
    Truck,
    CircleDot,
    BatteryCharging,
    Fuel,
    Wrench,
    Zap,
    CheckCircle2
} from "lucide-react";

const vehicles = [
    ["BIKE", "Bike", Bike],
    ["SCOOTER", "Scooter", Bike],
    ["CAR", "Car", CarFront],
    ["SUV", "SUV", CarFront],
    ["VAN", "Van", Truck]
];

const services = [

    [
        "TYRE_PUNCTURE",
        "Tyre Puncture",
        "Flat tyre and puncture assistance",
        CircleDot
    ],

    [
        "BATTERY_JUMPSTART",
        "Battery Jumpstart",
        "Help with a discharged battery",
        BatteryCharging
    ],

    [
        "FUEL_ASSISTANCE",
        "Fuel Assistance",
        "Emergency fuel support",
        Fuel
    ],

    [
        "ENGINE_BREAKDOWN",
        "Engine Breakdown",
        "Engine-related breakdown assistance",
        Zap
    ],

    [
        "TOWING",
        "Vehicle Towing",
        "Transport for an immobile vehicle",
        Truck
    ],

    [
        "MINOR_REPAIR",
        "Minor Repair",
        "Small roadside mechanical repairs",
        Wrench
    ]
];

export default function AssistanceSelector({
    form,
    onChange
}) {

    function select(name, value) {

        onChange({
            target: {
                name,
                value
            }
        });
    }

    return (

        <div className="pd-selector">

            <div className="pd-section-label">

                <span>01</span>

                <div>

                    <h3>Select your vehicle</h3>

                    <p>Choose the vehicle that needs assistance.</p>

                </div>

            </div>

            <div
                className="pd-vehicle-grid"
                role="group"
                aria-label="Vehicle type"
            >

                {vehicles.map(([value, title, Icon]) => (

                    <button
                        key={value}
                        type="button"
                        aria-pressed={form.vehicleType === value}
                        className={
                            `pd-vehicle-card ${
                                form.vehicleType === value
                                    ? "selected"
                                    : ""
                            }`
                        }
                        onClick={() =>
                            select("vehicleType", value)
                        }
                    >

                        <Icon size={35} strokeWidth={1.5} />

                        <strong>{title}</strong>

                        {form.vehicleType === value && (

                            <CheckCircle2
                                size={17}
                                className="pd-selection-check"
                            />

                        )}

                    </button>

                ))}

            </div>

            <div className="pd-section-label">

                <span>02</span>

                <div>

                    <h3>What assistance do you need?</h3>

                    <p>Select the service that matches your problem.</p>

                </div>

            </div>

            <div
                className="pd-service-grid"
                role="group"
                aria-label="Assistance service"
            >

                {services.map(([value, title, description, Icon]) => (

                    <button
                        key={value}
                        type="button"
                        aria-pressed={form.serviceType === value}
                        className={
                            `pd-service-card ${
                                form.serviceType === value
                                    ? "selected"
                                    : ""
                            }`
                        }
                        onClick={() =>
                            select("serviceType", value)
                        }
                    >

                        <div className="pd-service-icon">
                            <Icon size={25} />
                        </div>

                        <strong>{title}</strong>

                        <small>{description}</small>

                        {form.serviceType === value && (

                            <CheckCircle2
                                size={18}
                                className="pd-selection-check"
                            />

                        )}

                    </button>

                ))}

            </div>

        </div>

    );
}