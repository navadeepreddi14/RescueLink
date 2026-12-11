import useAuth from "../hooks/useAuth";

export default function AccountDetails() {

    const { user } = useAuth();

    return (
        <section className="panel">

            <h3>Account information</h3>

            <div className="details-grid">

                <div className="detail">
                    <span>Account ID</span>
                    <strong>{user.id}</strong>
                </div>

                <div className="detail">
                    <span>Full name</span>
                    <strong>{user.fullName}</strong>
                </div>

                <div className="detail">
                    <span>Email</span>
                    <strong>{user.email}</strong>
                </div>

                <div className="detail">
                    <span>Phone number</span>
                    <strong>{user.phone}</strong>
                </div>

                <div className="detail">
                    <span>Account role</span>
                    <strong>{user.role}</strong>
                </div>

                <div className="detail">
                    <span>Account status</span>
                    <strong>{user.accountStatus}</strong>
                </div>

            </div>

        </section>
    );
}