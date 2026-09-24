interface StatusBadgeProps {
    level: number;
}

export default function StatusBadge({
    level,
}: StatusBadgeProps) {
    let status = "Норма";
    let className = "normal";

    if (level >= 80) {
        status = "Высокий уровень";
        className = "warning";
    }

    if (level >= 95) {
        status = "Критический";
        className = "danger";
    }

    if (level < 20) {
        status = "Низкий уровень";
        className = "danger";
    }

    return (
        <span className={`status-badge ${className}`}>
            <span className="status-badge-dot"></span>
            {status}
        </span>
    );
}