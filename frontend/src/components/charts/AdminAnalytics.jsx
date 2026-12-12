import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

import {
    Activity,
    Users,
    Wrench,
    BarChart3
} from "lucide-react";

import "../../styles/premium/analytics.css";

const COLORS = [
    "#2563eb",
    "#38bdf8",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6"
];

function ChartPanel({ title, description, icon: Icon, children }) {
    return (
        <article className="analytics-card">

            <header className="analytics-heading">

                <div className="analytics-icon">
                    <Icon size={22} />
                </div>

                <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                </div>

            </header>

            {children}

        </article>
    );
}

function DonutChart({ data }) {

    const valid = data.every(
        item => item.value != null &&
            Number.isFinite(Number(item.value))
    );

    if (!valid) {
        return <div className="analytics-empty">Data unavailable</div>;
    }

    const total = data.reduce(
        (sum, item) => sum + Number(item.value), 0
    );

    if (total === 0) {
        return <div className="analytics-empty">No records available</div>;
    }

    return (
        <>
            <div className="analytics-donut">

                <ResponsiveContainer width="100%" height={230}>

                    <PieChart>

                        <Pie
                            data={data}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={65}
                            outerRadius={95}
                            paddingAngle={3}
                            stroke="none"
                        >
                            {data.map((item, index) => (
                                <Cell
                                    key={item.name}
                                    fill={COLORS[index % COLORS.length]}
                                />
                            ))}
                        </Pie>

                        <Tooltip />

                    </PieChart>

                </ResponsiveContainer>

                <div className="analytics-total">
                    <strong>{total}</strong>
                    <small>Total</small>
                </div>

            </div>

            <div className="analytics-legend">

                {data.map((item, index) => (

                    <div key={item.name}>

                        <span
                            className="analytics-dot"
                            style={{
                                background: COLORS[index % COLORS.length]
                            }}
                        />

                        <span>{item.name}</span>

                        <strong>{item.value}</strong>

                    </div>

                ))}

            </div>
        </>
    );
}

function StatusBarChart({ data }) {

    if (data.some(item => item.value == null)) {
        return <div className="analytics-empty">Data unavailable</div>;
    }

    if (data.every(item => Number(item.value) === 0)) {
        return <div className="analytics-empty">No records available</div>;
    }

    return (
        <ResponsiveContainer width="100%" height={280}>

            <BarChart
                data={data}
                margin={{ top: 15, right: 10, left: -15, bottom: 15 }}
            >

                <CartesianGrid
                    strokeDasharray="4 4"
                    vertical={false}
                    stroke="var(--rl-border)"
                />

                <XAxis
                    dataKey="name"
                    tick={{ fill: "var(--rl-muted)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                />

                <YAxis
                    allowDecimals={false}
                    tick={{ fill: "var(--rl-muted)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                />

                <Tooltip cursor={{ fill: "var(--rl-surface-hover)" }} />

                <Bar dataKey="value" name="Count" radius={[7, 7, 0, 0]}>

                    {data.map((item, index) => (
                        <Cell
                            key={item.name}
                            fill={COLORS[index % COLORS.length]}
                        />
                    ))}

                </Bar>

            </BarChart>

        </ResponsiveContainer>
    );
}

export default function AdminAnalytics({ stats }) {

    if (!stats) return null;

    const requests = [
        { name: "Searching", value: stats.searchingRequests },
        { name: "Assigned", value: stats.assignedRequests },
        { name: "Completed", value: stats.completedRequests },
        { name: "Expired", value: stats.expiredRequests },
        { name: "Cancelled", value: stats.cancelledRequests }
    ];

    const accounts = [
        { name: "Active", value: stats.activeAccounts },
        { name: "Suspended", value: stats.suspendedAccounts },
        { name: "Disabled", value: stats.disabledAccounts }
    ];

    const mechanics = [
        { name: "Pending", value: stats.pendingMechanics },
        { name: "Approved", value: stats.approvedMechanics },
        { name: "Available", value: stats.availableMechanics },
        { name: "Busy", value: stats.busyMechanics }
    ];

    const assignments = [
        { name: "Active", value: stats.activeAssignments },
        { name: "Completed", value: stats.completedAssignments }
    ];

    return (

        <section className="analytics-section">

            <div className="analytics-section-title">

                <h2>Operational Analytics</h2>

                <p>
                    Current database statistics.
                    Refresh statistics to retrieve updated values.
                </p>

            </div>

            <div className="analytics-grid">

                <ChartPanel
                    title="Request Distribution"
                    description="Assistance requests by status"
                    icon={Activity}
                >
                    <DonutChart data={requests} />
                </ChartPanel>

                <ChartPanel
                    title="Account Distribution"
                    description="User account status"
                    icon={Users}
                >
                    <DonutChart data={accounts} />
                </ChartPanel>

                <ChartPanel
                    title="Mechanic Operations"
                    description="Verification and availability counts may overlap"
                    icon={Wrench}
                >
                    <StatusBarChart data={mechanics} />
                </ChartPanel>

                <ChartPanel
                    title="Service Assignments"
                    description="Active and completed assignments"
                    icon={BarChart3}
                >
                    <StatusBarChart data={assignments} />
                </ChartPanel>

            </div>

        </section>

    );
}