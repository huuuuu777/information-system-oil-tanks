import type { Tank } from "../types";
import StatusBadge from "./StatusBadge";

interface TankTableProps {
    tanks: Tank[];
    onEdit: (tank: Tank) => void;
    onDelete: (tank: Tank) => void;
    onView: (tank: Tank) => void;
}

export default function TankTable({
    tanks,
    onEdit,
    onDelete,
    onView,
}: TankTableProps) {
    if (tanks.length === 0) {
        return (
            <div className="empty-state">
                <div className="empty-icon">◉</div>

                <h3>Резервуары не найдены</h3>

                <p>
                    Добавьте первый резервуар или измените параметры
                    фильтрации.
                </p>
            </div>
        );
    }

    return (
        <div className="table-wrapper">
            <table className="tank-table">
                <thead>
                    <tr>
                        <th>Резервуар</th>
                        <th>Тип топлива</th>
                        <th>Уровень</th>
                        <th>Объём</th>
                        <th>Дата измерения</th>
                        <th>Состояние</th>
                        <th></th>
                    </tr>
                </thead>

                <tbody>
                    {tanks.map((tank) => (
                        <tr key={tank.id}>
                            <td>
                                <button
                                    className="tank-name-button"
                                    onClick={() => onView(tank)}
                                >
                                    <span className="tank-mini-icon">
                                        ◉
                                    </span>

                                    <span>
                                        <strong>
                                            {tank.name}
                                        </strong>

                                        <small>
                                            ID #{tank.id}
                                        </small>
                                    </span>
                                </button>
                            </td>

                            <td>
                                <span className="fuel-type">
                                    {tank.fuel_type}
                                </span>
                            </td>

                            <td>
                                <div className="level-cell">
                                    <div className="level-number">
                                        {tank.level_m.toFixed(2)} м
                                    </div>

                                    <div className="level-bar">
                                        <div
                                            className="level-fill"
                                            style={{
                                                width: `${Math.min(
                                                    tank.level_m * 10,
                                                    100
                                                )}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            </td>

                            <td>
                                <strong>
                                    {tank.fuel_volume.toLocaleString(
                                        "ru-RU"
                                    )}
                                </strong>{" "}
                                л
                            </td>

                            <td>
                                {tank.measurement_date}
                            </td>

                            <td>
                                <StatusBadge
                                    level={tank.level_m * 10}
                                />
                            </td>

                            <td>
                                <div className="row-actions">
                                    <button
                                        className="small-action"
                                        title="Просмотреть"
                                        onClick={() =>
                                            onView(tank)
                                        }
                                    >
                                        👁
                                    </button>

                                    <button
                                        className="small-action"
                                        title="Изменить"
                                        onClick={() =>
                                            onEdit(tank)
                                        }
                                    >
                                        ✎
                                    </button>

                                    <button
                                        className="small-action danger-action"
                                        title="Удалить"
                                        onClick={() =>
                                            onDelete(tank)
                                        }
                                    >
                                        ×
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}