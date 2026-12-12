import {
    Activity,
    ClipboardList,
    CheckCircle2,
    Clock3,
    ShieldCheck,
    Wrench,
    MapPin,
    Users
} from "lucide-react";

const icons = [
    ClipboardList,
    Activity,
    CheckCircle2,
    Clock3,
    ShieldCheck,
    Wrench,
    MapPin,
    Users
];

export default function DashboardStats({ items = [] }) {

    return (

        <div className="pd-stats-grid">

            {items.map((item, index) => {

                const Icon = icons[index % icons.length];

                return (

                    <article
                        className="pd-stat-card"
                        key={item.label}
                    >

                        <div className="pd-stat-top">

                            <div className="pd-stat-icon">

                                <Icon size={22} />

                            </div>

                            <span className="pd-stat-source">
                                {item.source || "Account"}
                            </span>

                        </div>

                        <p>{item.label}</p>

                        <strong>{item.value ?? "--"}</strong>

                        {item.description && (

                            <small>{item.description}</small>

                        )}

                    </article>

                );
            })}

        </div>

    );
}