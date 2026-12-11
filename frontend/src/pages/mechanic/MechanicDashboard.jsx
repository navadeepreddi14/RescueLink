import {
    useEffect,
    useState,
    useCallback
} from "react";

import useAuth from "../../hooks/useAuth";

import MechanicProfileForm
    from "../../components/MechanicProfileForm";

import MechanicRequests
    from "../../components/MechanicRequests";

import ServiceHistory
    from "../../components/ServiceHistory";

import {

    createMechanicProfile,

    getMechanicProfile,

    updateMechanicProfile,

    updateMechanicAvailability,

    updateMechanicLocation

} from "../../services/mechanicService";

import "../../styles/MechanicProfile.css";
import "../../styles/CustomerDashboard.css";
import "../../styles/ServiceProgress.css";

export default function MechanicDashboard() {

    const { user } = useAuth();


    // PROFILE STATE

    const [profile, setProfile] = useState(null);

    const [loading, setLoading] = useState(true);

    const [loadFailed, setLoadFailed] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [editing, setEditing] =
        useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");


    // LOCATION STATE

    const [latitude, setLatitude] =
        useState("");

    const [longitude, setLongitude] =
        useState("");


    // LOAD MECHANIC PROFILE

    const loadProfile = useCallback(async () => {

        try {

            const result =
                await getMechanicProfile();

            setProfile(result);

            setLoadFailed(false);

            setLatitude(
                result?.latitude ?? ""
            );

            setLongitude(
                result?.longitude ?? ""
            );

        } catch (err) {

            if (err.response?.status === 404) {

                setProfile(null);

                setLoadFailed(false);

            } else {

                setLoadFailed(true);

                setError(

                    err.response?.data?.message ||

                    "Unable to load mechanic profile"
                );
            }

        } finally {

            setLoading(false);
        }

    }, []);


    // INITIAL PROFILE LOAD

    useEffect(() => {

        loadProfile();

    }, [loadProfile]);


    // PERIODIC PROFILE REFRESH

    useEffect(() => {

        if (!profile?.id || editing || submitting) {

            return;
        }

        const interval = setInterval(

            async () => {

                try {

                    const result =
                        await getMechanicProfile();

                    setProfile(result);

                    setLoadFailed(false);

                } catch {

                    // Preserve existing profile during
                    // temporary connection failures.
                }

            },

            15000
        );

        return () => clearInterval(interval);

    }, [
        profile?.id,
        editing,
        submitting
    ]);


    // CREATE OR UPDATE PROFILE

    async function saveProfile(data) {

        if (submitting) {

            return;
        }

        setSubmitting(true);

        setError("");

        setSuccess("");

        try {

            let result;

            if (profile) {

                result =
                    await updateMechanicProfile(data);

                setSuccess(

                    "Profile updated. Admin verification is required again."
                );

            } else {

                result =
                    await createMechanicProfile(data);

                setSuccess(

                    "Profile created successfully. Waiting for admin approval."
                );
            }

            setProfile(result);

            setEditing(false);

            await loadProfile();

        } catch (err) {

            setError(

                err.response?.data?.message ||

                "Unable to save mechanic profile"
            );

        } finally {

            setSubmitting(false);
        }
    }


    // UPDATE MECHANIC AVAILABILITY

    async function changeAvailability(status) {

        if (submitting) {

            return;
        }

        setSubmitting(true);

        setError("");

        setSuccess("");

        try {

            const result =
                await updateMechanicAvailability(
                    status
                );

            setProfile(result);

            setSuccess(

                `Availability updated to ${status}`
            );

        } catch (err) {

            setError(

                err.response?.data?.message ||

                "Unable to update availability"
            );

        } finally {

            setSubmitting(false);
        }
    }


    // SAVE MECHANIC PROFILE LOCATION

    async function saveLocation(

        lat = latitude,

        lng = longitude

    ) {

        if (submitting) {

            return;
        }

        if (

            String(lat).trim() === "" ||

            String(lng).trim() === ""

        ) {

            setError(

                "Latitude and longitude are required"
            );

            return;
        }

        const latitudeValue = Number(lat);

        const longitudeValue = Number(lng);

        if (

            !Number.isFinite(latitudeValue) ||

            !Number.isFinite(longitudeValue) ||

            latitudeValue < -90 ||

            latitudeValue > 90 ||

            longitudeValue < -180 ||

            longitudeValue > 180

        ) {

            setError(

                "Enter valid latitude and longitude"
            );

            return;
        }

        setSubmitting(true);

        setError("");

        setSuccess("");

        try {

            const result =
                await updateMechanicLocation(

                    Number(
                        latitudeValue.toFixed(7)
                    ),

                    Number(
                        longitudeValue.toFixed(7)
                    )
                );

            setProfile(result);

            setLatitude(
                result.latitude ?? latitudeValue
            );

            setLongitude(
                result.longitude ?? longitudeValue
            );

            setSuccess(

                "Mechanic location updated successfully."
            );

        } catch (err) {

            setError(

                err.response?.data?.message ||

                "Unable to update location"
            );

        } finally {

            setSubmitting(false);
        }
    }


    // DETECT BROWSER GPS LOCATION

    function detectLocation() {

        if (!navigator.geolocation) {

            setError(

                "Geolocation is not supported by this browser."
            );

            return;
        }

        setError("");

        setSuccess("");

        navigator.geolocation.getCurrentPosition(

            position => {

                const lat = Number(

                    position.coords.latitude
                        .toFixed(7)
                );

                const lng = Number(

                    position.coords.longitude
                        .toFixed(7)
                );

                setLatitude(lat);

                setLongitude(lng);

                saveLocation(lat, lng);
            },

            err => {

                setError(

                    err.message ||

                    "Unable to detect your location"
                );
            },

            {

                enableHighAccuracy: true,

                timeout: 15000,

                maximumAge: 0

            }
        );
    }


    // DEVELOPMENT DEMO LOCATION

    function useDemoLocation() {

        if (!import.meta.env.DEV) {

            return;
        }

        const demoLatitude = 17.3850440;

        const demoLongitude = 78.4866710;

        setLatitude(demoLatitude);

        setLongitude(demoLongitude);

        saveLocation(

            demoLatitude,

            demoLongitude
        );
    }


    // FORMAT ENUM VALUES

    function formatText(value) {

        return String(value || "")

            .replaceAll("_", " ");
    }


    // FORMAT DATE AND TIME

    function formatDate(value) {

        if (!value) {

            return "Not updated";
        }

        return new Date(value).toLocaleString();
    }


    // DERIVED PROFILE STATES

    const isApproved =

        profile?.verificationStatus === "APPROVED";

    const isBusy =

        profile?.availabilityStatus === "BUSY";

    const isAvailable =

        profile?.availabilityStatus === "AVAILABLE";

    const hasLocation =

        profile?.latitude != null &&

        profile?.longitude != null &&

        profile?.lastLocationAt != null;

    const locationFresh =

        hasLocation &&

        Date.now() -
            new Date(
                profile.lastLocationAt
            ).getTime() <= 15 * 60 * 1000 &&

        new Date(
            profile.lastLocationAt
        ).getTime() <= Date.now();


    // INITIAL LOADING UI

    if (loading) {

        return (

            <div className="rl-dashboard">

                <div className="rl-panel">

                    <h2>Loading Mechanic Dashboard...</h2>

                </div>

            </div>
        );
    }


    // PROFILE LOADING FAILURE

    if (loadFailed) {

        return (

            <div className="rl-dashboard">

                <section className="rl-panel">

                    <h2>Unable to Load Dashboard</h2>

                    <div className="service-error">

                        {error}

                    </div>

                    <button

                        className="service-action"

                        onClick={() => {

                            setError("");

                            setLoading(true);

                            loadProfile();
                        }}

                    >

                        Retry

                    </button>

                </section>

            </div>
        );
    }


    // MAIN DASHBOARD UI

    return (

        <div className="rl-dashboard">


            {/* DASHBOARD HERO */}

            <section className="rl-hero">

                <div>

                    <h1>Mechanic Dashboard</h1>

                    <p>

                        Welcome,{" "}

                        {user?.fullName || "Mechanic"}

                    </p>

                    <p>

                        Manage your roadside assistance
                        services, availability, live
                        assignments and service history.

                    </p>

                </div>

            </section>


            {/* GLOBAL ERROR MESSAGE */}

            {error && (

                <div className="service-error">

                    {error}

                </div>

            )}


            {/* GLOBAL SUCCESS MESSAGE */}

            {success && (

                <div className="service-success">

                    {success}

                </div>

            )}


            {/* CREATE MECHANIC PROFILE */}

            {!profile && (

                <section className="rl-panel">

                    <h2>Create Mechanic Profile</h2>

                    <p>

                        Complete your professional profile
                        to start receiving roadside
                        assistance requests.

                    </p>

                    <p>

                        Your profile must be approved by
                        an administrator before you can
                        become available.

                    </p>

                    <MechanicProfileForm

                        profile={null}

                        onSubmit={saveProfile}

                        submitting={submitting}

                        onCancel={() => {}}

                    />

                </section>

            )}


            {/* EXISTING PROFILE */}

            {profile && (

                <>


                    {/* PROFILE STATISTICS */}

                    <section className="rl-stat-grid">

                        <div className="rl-panel">

                            <p>Verification Status</p>

                            <h3>

                                {formatText(
                                    profile.verificationStatus
                                )}

                            </h3>

                        </div>

                        <div className="rl-panel">

                            <p>Availability Status</p>

                            <h3>

                                {formatText(
                                    profile.availabilityStatus
                                )}

                            </h3>

                        </div>

                        <div className="rl-panel">

                            <p>Experience</p>

                            <h3>

                                {profile.experienceYears}

                                {" "}Years

                            </h3>

                        </div>

                        <div className="rl-panel">

                            <p>Service Radius</p>

                            <h3>

                                {profile.serviceRadiusKm}

                                {" "}km

                            </h3>

                        </div>

                    </section>


                    {/* VERIFICATION NOTIFICATIONS */}

                    {profile.verificationStatus ===
                        "PENDING" && (

                        <div className="service-notice">

                            <h3>Verification Pending</h3>

                            <p>

                                Your mechanic profile is
                                waiting for administrator
                                approval.

                            </p>

                        </div>

                    )}

                    {profile.verificationStatus ===
                        "REJECTED" && (

                        <div className="service-error">

                            <h3>Profile Rejected</h3>

                            <p>

                                Update your profile and
                                submit it for verification
                                again.

                            </p>

                        </div>

                    )}

                    {isApproved && (

                        <div className="service-success">

                            Your mechanic profile is approved.

                        </div>

                    )}


                    {/* MECHANIC PROFILE DETAILS */}

                    <section className="rl-panel">

                        <div className="history-heading">

                            <h2>Professional Profile</h2>

                            <div className="rl-actions">

                                <button

                                    type="button"

                                    className="service-secondary"

                                    disabled={

                                        isBusy ||

                                        submitting

                                    }

                                    onClick={() =>

                                        setEditing(
                                            previous =>
                                                !previous
                                        )
                                    }

                                >

                                    {editing

                                        ? "Cancel Editing"

                                        : "Edit Profile"}

                                </button>

                                <button

                                    type="button"

                                    className="service-secondary"

                                    disabled={submitting}

                                    onClick={loadProfile}

                                >

                                    Refresh Profile

                                </button>

                            </div>

                        </div>


                        {/* EDIT PROFILE FORM */}

                        {editing ? (

                            <MechanicProfileForm

                                profile={profile}

                                onSubmit={saveProfile}

                                submitting={submitting}

                                onCancel={() =>
                                    setEditing(false)
                                }

                            />

                        ) : (

                            <div className="history-details">

                                <p>

                                    <strong>
                                        Business Name:
                                    </strong>{" "}

                                    {profile.businessName}

                                </p>

                                <p>

                                    <strong>
                                        Mechanic Name:
                                    </strong>{" "}

                                    {profile.fullName ||
                                        user?.fullName}

                                </p>

                                <p>

                                    <strong>
                                        Experience:
                                    </strong>{" "}

                                    {profile.experienceYears}

                                    {" "}years

                                </p>

                                <p>

                                    <strong>
                                        Service Radius:
                                    </strong>{" "}

                                    {profile.serviceRadiusKm}

                                    {" "}km

                                </p>

                                <p>

                                    <strong>
                                        Supported Services:
                                    </strong>{" "}

                                    {(profile.supportedServices ||
                                        [])

                                        .map(formatText)

                                        .join(", ")}

                                </p>

                                <p>

                                    <strong>
                                        Supported Vehicles:
                                    </strong>{" "}

                                    {(profile.supportedVehicles ||
                                        [])

                                        .map(formatText)

                                        .join(", ")}

                                </p>

                            </div>

                        )}

                        {isBusy && (

                            <p>

                                Profile editing is disabled
                                during an active assignment.

                            </p>

                        )}

                    </section>


                    {/* AVAILABILITY MANAGEMENT */}

                    <section className="rl-panel">

                        <h2>Availability Management</h2>

                        <p>

                            Current status:{" "}

                            <strong>

                                {formatText(
                                    profile.availabilityStatus
                                )}

                            </strong>

                        </p>

                        {!isApproved && (

                            <div className="service-notice">

                                Admin approval is required
                                before becoming available.

                            </div>

                        )}

                        {!locationFresh && (

                            <div className="service-notice">

                                Update your current location
                                before receiving new
                                assistance requests.

                            </div>

                        )}

                        {isBusy && (

                            <div className="service-notice">

                                You have an active assignment.

                                Availability will be released
                                after the service is completed.

                            </div>

                        )}

                        <div className="rl-actions">

                            <button

                                type="button"

                                className="rl-button"

                                disabled={

                                    submitting ||

                                    !isApproved ||

                                    !locationFresh ||

                                    isBusy ||

                                    isAvailable
                                }

                                onClick={() =>

                                    changeAvailability(
                                        "AVAILABLE"
                                    )
                                }

                            >

                                Go Available

                            </button>

                            <button

                                type="button"

                                className="service-secondary"

                                disabled={

                                    submitting ||

                                    isBusy ||

                                    profile.availabilityStatus
                                        === "OFFLINE"
                                }

                                onClick={() =>

                                    changeAvailability(
                                        "OFFLINE"
                                    )
                                }

                            >

                                Go Offline

                            </button>

                        </div>

                    </section>


                    {/* PROFILE LOCATION MANAGEMENT */}

                    <section className="rl-panel">

                        <h2>Current Service Location</h2>

                        <p>

                            Your current location is used
                            to match nearby roadside
                            assistance requests.

                        </p>

                        <div className="service-charge-form">

                            <label>

                                Latitude

                                <input

                                    type="number"

                                    min="-90"

                                    max="90"

                                    step="0.0000001"

                                    value={latitude}

                                    disabled={submitting}

                                    onChange={event =>

                                        setLatitude(
                                            event.target.value
                                        )
                                    }

                                />

                            </label>

                            <label>

                                Longitude

                                <input

                                    type="number"

                                    min="-180"

                                    max="180"

                                    step="0.0000001"

                                    value={longitude}

                                    disabled={submitting}

                                    onChange={event =>

                                        setLongitude(
                                            event.target.value
                                        )
                                    }

                                />

                            </label>

                            <div className="rl-actions">

                                <button

                                    type="button"

                                    className="rl-button"

                                    disabled={submitting}

                                    onClick={() =>

                                        saveLocation()
                                    }

                                >

                                    Save Location

                                </button>

                                <button

                                    type="button"

                                    className="service-secondary"

                                    disabled={submitting}

                                    onClick={detectLocation}

                                >

                                    Detect My Location

                                </button>

                                {import.meta.env.DEV && (

                                    <button

                                        type="button"

                                        className="service-secondary"

                                        disabled={submitting}

                                        onClick={useDemoLocation}

                                    >

                                        Use Demo Location

                                    </button>

                                )}

                            </div>

                        </div>

                        <p>

                            Last location update:{" "}

                            {formatDate(
                                profile.lastLocationAt
                            )}

                        </p>

                        {locationFresh ? (

                            <div className="service-success">

                                Location is up to date.

                            </div>

                        ) : (

                            <div className="service-notice">

                                Location is missing or stale.

                            </div>

                        )}

                    </section>


                    {/* PHASE 7, 8, 9 AND 10 */}

                    <MechanicRequests

                        onAssignmentAccepted={loadProfile}

                    />


                    {/* PHASE 10 - SERVICE HISTORY */}

                    <ServiceHistory />

                </>

            )}

        </div>
    );
}