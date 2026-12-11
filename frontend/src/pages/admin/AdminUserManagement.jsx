import { useEffect, useState } from "react";

import {
    getAdminUsers,
    getAdminUser,
    updateAdminUser,
    updateAdminUserStatus,
    deleteAdminUser,
    getAdminMechanicProfile
} from "../../services/adminService";

export default function AdminUserManagement({
    role,
    onChanged
}) {

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selected, setSelected] = useState(null);
    const [profile, setProfile] = useState(null);
    const [profileMessage, setProfileMessage] = useState("");
    const [editing, setEditing] = useState(false);
    const [revision, setRevision] = useState(0);

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        phone: ""
    });

    function errorMessage(error) {
        return error.response?.data?.message
            || error.message
            || "Something went wrong.";
    }

    useEffect(() => {

        let cancelled = false;

        const timer = setTimeout(async () => {

            setLoading(true);
            setError("");

            try {

                const data = await getAdminUsers({
                    role,
                    search,
                    status: status || undefined,
                    page,
                    size: 10
                });

                if (cancelled) return;

                setUsers(data.content || []);
                setTotalPages(data.totalPages || 0);
                setTotalElements(data.totalElements || 0);

                if (
                    page > 0 &&
                    page >= data.totalPages
                ) {
                    setPage(
                        Math.max(0, data.totalPages - 1)
                    );
                }

            } catch (error) {

                if (!cancelled) {
                    setError(errorMessage(error));
                    setUsers([]);
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }
            }

        }, 300);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };

    }, [role, search, status, page, revision]);

    function refresh() {
        setRevision(previous => previous + 1);
        onChanged?.();
    }

    async function viewUser(id, edit = false) {

        setProcessing(true);
        setError("");
        setSuccess("");
        setSelected(null);
        setProfile(null);
        setProfileMessage("");

        try {

            const data = await getAdminUser(id);

            setSelected(data);
            setEditing(edit);

            setForm({
                fullName: data.fullName,
                email: data.email,
                phone: data.phone
            });

            if (data.role === "MECHANIC") {

                try {

                    const mechanicProfile =
                        await getAdminMechanicProfile(id);

                    setProfile(mechanicProfile);

                } catch (error) {

                    setProfileMessage(
                        error.response?.status === 404
                            ? "Mechanic profile not created."
                            : errorMessage(error)
                    );
                }
            }

        } catch (error) {

            setError(errorMessage(error));

        } finally {

            setProcessing(false);
        }
    }

    async function saveUser(event) {

        event.preventDefault();

        if (!selected) return;

        setProcessing(true);
        setError("");
        setSuccess("");

        try {

            const updated = await updateAdminUser(
                selected.id,
                form
            );

            setSelected(updated);
            setEditing(false);
            setSuccess("User details updated successfully.");

            refresh();

        } catch (error) {

            setError(errorMessage(error));

        } finally {

            setProcessing(false);
        }
    }

    async function changeStatus(user, newStatus) {

        const confirmed = window.confirm(
            `Change ${user.fullName}'s account status to ${newStatus}?`
        );

        if (!confirmed) return;

        setProcessing(true);
        setError("");
        setSuccess("");

        try {

            const updated =
                await updateAdminUserStatus(
                    user.id,
                    newStatus
                );

            setSelected(previous =>
                previous?.id === user.id
                    ? updated
                    : previous
            );

            setSuccess(
                `Account status changed to ${newStatus}.`
            );

            refresh();

        } catch (error) {

            setError(errorMessage(error));

        } finally {

            setProcessing(false);
        }
    }

    async function removeUser(user) {

        const confirmed = window.confirm(
            `Deactivate ${user.fullName}? ` +
            "Login access will be disabled. " +
            "Existing service history will be preserved."
        );

        if (!confirmed) return;

        setProcessing(true);
        setError("");
        setSuccess("");

        try {

            await deleteAdminUser(user.id);

            setSelected(previous =>
                previous?.id === user.id
                    ? {
                        ...previous,
                        accountStatus: "DISABLED"
                    }
                    : previous
            );

            setSuccess(
                "Account deactivated successfully."
            );

            refresh();

        } catch (error) {

            setError(errorMessage(error));

        } finally {

            setProcessing(false);
        }
    }

    return (

        <section className="rl-panel">

            <div className="rl-panel-header">

                <div>

                    <h2>
                        {role === "CUSTOMER"
                            ? "Customer Administration"
                            : "Mechanic Administration"}
                    </h2>

                    <p className="rl-muted">
                        Total accounts: {totalElements}
                    </p>

                </div>

                <button
                    className="rl-button rl-secondary"
                    onClick={refresh}
                    disabled={processing || loading}
                >
                    Refresh
                </button>

            </div>

            {error && (
                <div className="rl-error">{error}</div>
            )}

            {success && (
                <div className="rl-success">{success}</div>
            )}

            <div className="admin-filters">

                <input
                    type="search"
                    placeholder="Search name, email or phone"
                    value={search}
                    onChange={event => {
                        setSearch(event.target.value);
                        setPage(0);
                    }}
                />

                <select
                    value={status}
                    onChange={event => {
                        setStatus(event.target.value);
                        setPage(0);
                    }}
                >
                    <option value="">All statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="SUSPENDED">Suspended</option>
                    <option value="DISABLED">Disabled</option>
                </select>

            </div>

            {loading ? (

                <p>Loading accounts...</p>

            ) : (

                <div className="admin-table-wrapper">

                    <table className="admin-table">

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {users.length === 0 && (
                                <tr>
                                    <td colSpan={6}>
                                        {error
                                            ? "Unable to load accounts."
                                            : "No accounts found."}
                                    </td>
                                </tr>
                            )}

                            {users.map(user => (

                                <tr key={user.id}>

                                    <td>{user.id}</td>

                                    <td>{user.fullName}</td>

                                    <td>{user.email}</td>

                                    <td>{user.phone}</td>

                                    <td>
                                        <span
                                            className={
                                                "admin-status " +
                                                user.accountStatus.toLowerCase()
                                            }
                                        >
                                            {user.accountStatus}
                                        </span>
                                    </td>

                                    <td>

                                        <div className="admin-actions">

                                            <button
                                                disabled={processing}
                                                onClick={() =>
                                                    viewUser(user.id)
                                                }
                                            >
                                                View
                                            </button>

                                            <button
                                                disabled={processing}
                                                onClick={() =>
                                                    viewUser(user.id, true)
                                                }
                                            >
                                                Edit
                                            </button>

                                            {user.accountStatus === "ACTIVE" ? (

                                                <button
                                                    className="admin-warning"
                                                    disabled={processing}
                                                    onClick={() =>
                                                        changeStatus(
                                                            user,
                                                            "SUSPENDED"
                                                        )
                                                    }
                                                >
                                                    Suspend
                                                </button>

                                            ) : (

                                                <button
                                                    className="admin-green"
                                                    disabled={processing}
                                                    onClick={() =>
                                                        changeStatus(
                                                            user,
                                                            "ACTIVE"
                                                        )
                                                    }
                                                >
                                                    Reactivate
                                                </button>

                                            )}

                                            {user.accountStatus !== "DISABLED" && (

                                                <button
                                                    className="admin-danger"
                                                    disabled={processing}
                                                    onClick={() =>
                                                        removeUser(user)
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            )}

                                        </div>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

            <div className="admin-pagination">

                <button
                    disabled={page === 0 || loading}
                    onClick={() =>
                        setPage(previous => previous - 1)
                    }
                >
                    Previous
                </button>

                <span>
                    Page {totalPages === 0 ? 0 : page + 1}
                    {" of "}
                    {totalPages}
                </span>

                <button
                    disabled={
                        page + 1 >= totalPages || loading
                    }
                    onClick={() =>
                        setPage(previous => previous + 1)
                    }
                >
                    Next
                </button>

            </div>

            {selected && (

                <div className="admin-detail-panel">

                    <div className="rl-panel-header">

                        <h2>
                            {editing
                                ? "Edit Account"
                                : "Account Details"}
                        </h2>

                        <button
                            disabled={processing}
                            onClick={() => {
                                setSelected(null);
                                setEditing(false);
                            }}
                        >
                            Close
                        </button>

                    </div>

                    {editing ? (

                        <form
                            className="admin-edit-form"
                            onSubmit={saveUser}
                        >

                            <label>
                                Full Name

                                <input
                                    required
                                    minLength={2}
                                    maxLength={100}
                                    value={form.fullName}
                                    onChange={event =>
                                        setForm({
                                            ...form,
                                            fullName: event.target.value
                                        })
                                    }
                                />

                            </label>

                            <label>
                                Email

                                <input
                                    type="email"
                                    required
                                    maxLength={150}
                                    value={form.email}
                                    onChange={event =>
                                        setForm({
                                            ...form,
                                            email: event.target.value
                                        })
                                    }
                                />

                            </label>

                            <label>
                                Phone

                                <input
                                    type="tel"
                                    required
                                    pattern="[+]?[0-9]{10,15}"
                                    value={form.phone}
                                    onChange={event =>
                                        setForm({
                                            ...form,
                                            phone: event.target.value
                                        })
                                    }
                                />

                            </label>

                            <button
                                className="rl-button rl-green"
                                disabled={processing}
                                type="submit"
                            >
                                {processing
                                    ? "Saving..."
                                    : "Save Changes"}
                            </button>

                        </form>

                    ) : (

                        <div className="admin-details-grid">

                            <div>
                                <span>User ID</span>
                                <strong>{selected.id}</strong>
                            </div>

                            <div>
                                <span>Full Name</span>
                                <strong>{selected.fullName}</strong>
                            </div>

                            <div>
                                <span>Email</span>
                                <strong>{selected.email}</strong>
                            </div>

                            <div>
                                <span>Phone</span>
                                <strong>{selected.phone}</strong>
                            </div>

                            <div>
                                <span>Role</span>
                                <strong>{selected.role}</strong>
                            </div>

                            <div>
                                <span>Status</span>
                                <strong>{selected.accountStatus}</strong>
                            </div>

                            <div>
                                <span>Registered On</span>
                                <strong>
                                    {new Date(
                                        selected.createdAt
                                    ).toLocaleString()}
                                </strong>
                            </div>

                            <div>
                                <span>Last Updated</span>
                                <strong>
                                    {new Date(
                                        selected.updatedAt
                                    ).toLocaleString()}
                                </strong>
                            </div>

                        </div>

                    )}

                    {profileMessage && (
                        <p>{profileMessage}</p>
                    )}

                    {profile && (

                        <div className="admin-mechanic-profile">

                            <h3>Mechanic Business Profile</h3>

                            <div className="admin-details-grid">

                                <div>
                                    <span>Business Name</span>
                                    <strong>{profile.businessName}</strong>
                                </div>

                                <div>
                                    <span>Experience</span>
                                    <strong>
                                        {profile.experienceYears} years
                                    </strong>
                                </div>

                                <div>
                                    <span>Verification</span>
                                    <strong>
                                        {profile.verificationStatus}
                                    </strong>
                                </div>

                                <div>
                                    <span>Availability</span>
                                    <strong>
                                        {profile.availabilityStatus}
                                    </strong>
                                </div>

                                <div>
                                    <span>Service Radius</span>
                                    <strong>
                                        {profile.serviceRadiusKm} km
                                    </strong>
                                </div>

                                <div>
                                    <span>Supported Vehicles</span>
                                    <strong>
                                        {profile.supportedVehicles?.join(", ")}
                                    </strong>
                                </div>

                                <div>
                                    <span>Supported Services</span>
                                    <strong>
                                        {profile.supportedServices
                                            ?.map(service =>
                                                service.replaceAll("_", " ")
                                            )
                                            .join(", ")}
                                    </strong>
                                </div>

                            </div>

                        </div>

                    )}

                </div>

            )}

        </section>

    );
}