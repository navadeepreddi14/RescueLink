import { useState } from "react";

const SERVICES = [
    { value: "TYRE_PUNCTURE", label: "Tyre Puncture" },
    { value: "BATTERY_JUMPSTART", label: "Battery Jumpstart" },
    { value: "FUEL_ASSISTANCE", label: "Fuel Assistance" },
    { value: "ENGINE_BREAKDOWN", label: "Engine Breakdown" },
    { value: "TOWING", label: "Towing" },
    { value: "MINOR_REPAIR", label: "Minor Repair" }
];

const VEHICLES = [
    { value: "BIKE", label: "Bike" },
    { value: "SCOOTER", label: "Scooter" },
    { value: "CAR", label: "Car" },
    { value: "SUV", label: "SUV" },
    { value: "VAN", label: "Van" }
];

export default function MechanicProfileForm({
    profile,
    onSubmit,
    onCancel,
    submitting
}) {

    const [form, setForm] = useState({
        businessName: profile?.businessName ?? "",
        experienceYears: profile?.experienceYears ?? 0,
        supportedServices: profile?.supportedServices ?? [],
        supportedVehicles: profile?.supportedVehicles ?? [],
        serviceRadiusKm: profile?.serviceRadiusKm ?? 15
    });

    const [error, setError] = useState("");

    function handleChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    function toggleSelection(field, value) {

        setForm(previous => {

            const selected = previous[field];

            return {
                ...previous,

                [field]: selected.includes(value)
                    ? selected.filter(item => item !== value)
                    : [...selected, value]
            };
        });
    }

    async function handleSubmit(event) {

        event.preventDefault();
        setError("");

        if (form.businessName.trim().length < 2) {
            setError("Enter a valid business name.");
            return;
        }

        if (form.supportedServices.length === 0) {
            setError("Select at least one service.");
            return;
        }

        if (form.supportedVehicles.length === 0) {
            setError("Select at least one vehicle type.");
            return;
        }

        await onSubmit({
            businessName: form.businessName.trim(),
            experienceYears: Number(form.experienceYears),
            supportedServices: form.supportedServices,
            supportedVehicles: form.supportedVehicles,
            serviceRadiusKm: Number(form.serviceRadiusKm)
        });
    }

    return (
        <section className="rl-panel">

            <h2>
                {profile ? "Edit Mechanic Profile" : "Create Mechanic Profile"}
            </h2>

            <p className="rl-muted">
                Configure your roadside assistance services.
            </p>

            {profile && (
                <div className="rl-notice">
                    Updating your profile requires administrator
                    approval again.
                </div>
            )}

            {error && (
                <div className="rl-error">{error}</div>
            )}

            <form onSubmit={handleSubmit}>

                <fieldset
                    disabled={submitting}
                    className="rl-fieldset"
                >

                    <div className="rl-form-grid">

                        <label className="rl-field">
                            Business Name

                            <input
                                type="text"
                                name="businessName"
                                value={form.businessName}
                                onChange={handleChange}
                                minLength={2}
                                maxLength={150}
                                placeholder="Enter garage or business name"
                                required
                            />
                        </label>

                        <label className="rl-field">
                            Experience (Years)

                            <input
                                type="number"
                                name="experienceYears"
                                value={form.experienceYears}
                                onChange={handleChange}
                                min="0"
                                max="70"
                                step="1"
                                required
                            />
                        </label>

                        <label className="rl-field">
                            Service Radius (KM)

                            <input
                                type="number"
                                name="serviceRadiusKm"
                                value={form.serviceRadiusKm}
                                onChange={handleChange}
                                min="0.01"
                                max="9999.99"
                                step="0.01"
                                required
                            />
                        </label>

                    </div>

                    <h3>Supported Services</h3>

                    <div className="rl-options">

                        {SERVICES.map(service => (

                            <label
                                key={service.value}
                                className="rl-option"
                            >

                                <input
                                    type="checkbox"
                                    checked={form.supportedServices.includes(
                                        service.value
                                    )}
                                    onChange={() =>
                                        toggleSelection(
                                            "supportedServices",
                                            service.value
                                        )
                                    }
                                />

                                {service.label}

                            </label>

                        ))}

                    </div>

                    <h3>Supported Vehicles</h3>

                    <div className="rl-options">

                        {VEHICLES.map(vehicle => (

                            <label
                                key={vehicle.value}
                                className="rl-option"
                            >

                                <input
                                    type="checkbox"
                                    checked={form.supportedVehicles.includes(
                                        vehicle.value
                                    )}
                                    onChange={() =>
                                        toggleSelection(
                                            "supportedVehicles",
                                            vehicle.value
                                        )
                                    }
                                />

                                {vehicle.label}

                            </label>

                        ))}

                    </div>

                    <div className="rl-actions">

                        <button
                            type="submit"
                            className="rl-button"
                        >
                            {submitting
                                ? "Saving..."
                                : profile
                                    ? "Update Profile"
                                    : "Create Profile"}
                        </button>

                        {onCancel && (
                            <button
                                type="button"
                                className="rl-button rl-secondary"
                                onClick={onCancel}
                            >
                                Cancel
                            </button>
                        )}

                    </div>

                </fieldset>

            </form>

        </section>
    );
}