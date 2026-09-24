interface StatCardProps {
    title: string;
    value: string;
    subtitle: string;
    icon: string;
    type?: "blue" | "green" | "orange" | "purple";
}

export default function StatCard({
    title,
    value,
    subtitle,
    icon,
    type = "blue",
}: StatCardProps) {
    return (
        <div className="stat-card">
            <div className={`stat-icon ${type}`}>
                {icon}
            </div>

            <div className="stat-content">
                <div className="stat-title">{title}</div>

                <div className="stat-value">
                    {value}
                </div>

                <div className="stat-subtitle">
                    {subtitle}
                </div>
            </div>
        </div>
    );
}