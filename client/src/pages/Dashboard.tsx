import { useMemo, useState } from "react";
import type { Tank, TankForm } from "../types";
import StatCard from "../components/StatCard";
import TankTable from "../components/TankTable";
import TankModal from "../components/TankModal";

interface DashboardProps {
    tanks: Tank[];
    loading: boolean;
    error: string;
    onAdd: (form: TankForm) => Promise<void>;
    onEdit: (id: number, form: TankForm) => Promise<void>;
    onDelete: (id: number) => Promise<void>;
}

function getFuelClass(fuelType: string) {
    const value = fuelType.toLowerCase();

    if (
        value.includes("бенз") ||
        value.includes("gasoline") ||
        value.includes("petrol")
    ) {
        return "fuel-gasoline";
    }

    if (
        value.includes("диз") ||
        value.includes("diesel")
    ) {
        return "fuel-diesel";
    }

    if (
        value.includes("керос") ||
        value.includes("kerosene")
    ) {
        return "fuel-kerosene";
    }

    if (
        value.includes("мазут") ||
        value.includes("fuel oil")
    ) {
        return "fuel-mazut";
    }

    if (
        value.includes("нефт") ||
        value.includes("oil")
    ) {
        return "fuel-oil";
    }

    return "fuel-default";
}

function getFuelIcon(fuelType: string) {
    const value = fuelType.toLowerCase();

    if (
        value.includes("бенз") ||
        value.includes("gasoline") ||
        value.includes("petrol")
    ) {
        return "⛽";
    }

    if (
        value.includes("диз") ||
        value.includes("diesel")
    ) {
        return "◈";
    }

    if (
        value.includes("керос") ||
        value.includes("kerosene")
    ) {
        return "◉";
    }

    if (
        value.includes("мазут") ||
        value.includes("fuel oil")
    ) {
        return "◆";
    }

    if (
        value.includes("нефт") ||
        value.includes("oil")
    ) {
        return "⬢";
    }

    return "◉";
}

function getLevelPercent(level: number) {
    if (!Number.isFinite(level) || level <= 0) {
        return 0;
    }

    return Math.min(100, Math.max(0, level * 10));
}

function getStatus(level: number) {
    const percent = getLevelPercent(level);

    if (percent <= 20) {
        return {
            text: "Низкий уровень",
            className: "details-status-danger",
        };
    }

    if (percent <= 40) {
        return {
            text: "Требуется пополнение",
            className: "details-status-warning",
        };
    }

    return {
        text: "Нормальный уровень",
        className: "details-status-normal",
    };
}

export default function Dashboard({
    tanks,
    loading,
    error,
    onAdd,
    onEdit,
    onDelete,
}: DashboardProps) {
    const [search, setSearch] = useState("");
    const [fuelType, setFuelType] = useState("");
    const [sort, setSort] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingTank, setEditingTank] =
        useState<Tank | null>(null);

    const [viewTank, setViewTank] =
        useState<Tank | null>(null);

    const filteredTanks = useMemo(() => {
        let result = [...tanks];

        if (search.trim()) {
            const query = search.toLowerCase();

            result = result.filter((tank) =>
                tank.name.toLowerCase().includes(query)
            );
        }

        if (fuelType) {
            result = result.filter(
                (tank) => tank.fuel_type === fuelType
            );
        }

        if (sort === "volume-asc") {
            result.sort(
                (a, b) => a.fuel_volume - b.fuel_volume
            );
        }

        if (sort === "volume-desc") {
            result.sort(
                (a, b) => b.fuel_volume - a.fuel_volume
            );
        }

        if (sort === "level-asc") {
            result.sort(
                (a, b) => a.level_m - b.level_m
            );
        }

        if (sort === "level-desc") {
            result.sort(
                (a, b) => b.level_m - a.level_m
            );
        }

        return result;
    }, [tanks, search, fuelType, sort]);

    const totalVolume = tanks.reduce(
        (sum, tank) => sum + tank.fuel_volume,
        0
    );

    const averageLevel =
        tanks.length > 0
            ? tanks.reduce(
                  (sum, tank) => sum + tank.level_m,
                  0
              ) / tanks.length
            : 0;

    const fuelTypes = Array.from(
        new Set(
            tanks.map((tank) => tank.fuel_type)
        )
    );

    const openAddModal = () => {
        setEditingTank(null);
        setModalOpen(true);
    };

    const openEditModal = (tank: Tank) => {
        setEditingTank(tank);
        setModalOpen(true);
    };

    const handleSubmit = async (form: TankForm) => {
        if (editingTank) {
            await onEdit(
                editingTank.id,
                form
            );
        } else {
            await onAdd(form);
        }

        setModalOpen(false);
        setEditingTank(null);
    };

    const handleDelete = async (tank: Tank) => {
        const confirmed = window.confirm(
            `Удалить резервуар "${tank.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await onDelete(tank.id);
        } catch (err) {
            alert(
                err instanceof Error
                    ? err.message
                    : "Не удалось удалить резервуар"
            );
        }
    };

    return (
        <>
            <div className="stats-grid">
                <StatCard
                    title="Всего резервуаров"
                    value={String(tanks.length)}
                    subtitle="Объектов в системе"
                    icon="◉"
                    type="blue"
                />

                <StatCard
                    title="Общий объём"
                    value={`${totalVolume.toLocaleString(
                        "ru-RU"
                    )} л`}
                    subtitle="Текущий запас топлива"
                    icon="▰"
                    type="green"
                />

                <StatCard
                    title="Средний уровень"
                    value={`${averageLevel.toFixed(
                        2
                    )} м`}
                    subtitle="По всем резервуарам"
                    icon="↕"
                    type="orange"
                />

                <StatCard
                    title="Типов топлива"
                    value={String(
                        fuelTypes.length
                    )}
                    subtitle="Различных категорий"
                    icon="◆"
                    type="purple"
                />
            </div>

            <section className="content-card">
                <div className="content-card-header">
                    <div>
                        <h2>Резервуары</h2>

                        <p>
                            Список всех резервуаров системы
                        </p>
                    </div>

                    <button
                        className="primary-button"
                        onClick={openAddModal}
                    >
                        ＋ Добавить
                    </button>
                </div>

                <div className="filters">
                    <div className="search-box">
                        <span>⌕</span>

                        <input
                            placeholder="Поиск по названию..."
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target.value
                                )
                            }
                        />
                    </div>

                    <select
                        value={fuelType}
                        onChange={(event) =>
                            setFuelType(
                                event.target.value
                            )
                        }
                    >
                        <option value="">
                            Все типы топлива
                        </option>

                        {fuelTypes.map((type) => (
                            <option
                                value={type}
                                key={type}
                            >
                                {type}
                            </option>
                        ))}
                    </select>

                    <select
                        value={sort}
                        onChange={(event) =>
                            setSort(
                                event.target.value
                            )
                        }
                    >
                        <option value="">
                            Сортировка
                        </option>

                        <option value="volume-asc">
                            Объём: по возрастанию
                        </option>

                        <option value="volume-desc">
                            Объём: по убыванию
                        </option>

                        <option value="level-asc">
                            Уровень: по возрастанию
                        </option>

                        <option value="level-desc">
                            Уровень: по убыванию
                        </option>
                    </select>
                </div>

                {loading && (
                    <div className="loading">
                        <div className="spinner" />
                        Загрузка данных...
                    </div>
                )}

                {error && !loading && (
                    <div className="connection-error">
                        <div className="error-icon">
                            !
                        </div>

                        <div>
                            <strong>
                                Не удалось подключиться к серверу
                            </strong>

                            <p>{error}</p>
                        </div>
                    </div>
                )}

                {!loading && !error && (
                    <TankTable
                        tanks={filteredTanks}
                        onEdit={openEditModal}
                        onDelete={handleDelete}
                        onView={setViewTank}
                    />
                )}
            </section>

            <TankModal
                isOpen={modalOpen}
                tank={editingTank}
                onClose={() => {
                    setModalOpen(false);
                    setEditingTank(null);
                }}
                onSubmit={handleSubmit}
            />

            {viewTank && (
                <div
                    className="modal-overlay details-overlay"
                    onMouseDown={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            setViewTank(null);
                        }
                    }}
                >
                    {(() => {
                        const fuelClass =
                            getFuelClass(
                                viewTank.fuel_type
                            );

                        const fillPercent =
                            getLevelPercent(
                                viewTank.level_m
                            );

                        const status =
                            getStatus(
                                viewTank.level_m
                            );

                        return (
                            <div
                                className={`details-modal tank-details-modal ${fuelClass}`}
                            >
                                <div className="details-modal-top">
                                    <div>
                                        <span className="details-eyebrow">
                                            РЕЗЕРВУАР #
                                            {
                                                viewTank.id
                                            }
                                        </span>

                                        <div className="details-fuel-name">
                                            <span>
                                                {getFuelIcon(
                                                    viewTank.fuel_type
                                                )}
                                            </span>

                                            {
                                                viewTank.name
                                            }
                                        </div>
                                    </div>

                                    <button
                                        className="modal-close"
                                        onClick={() =>
                                            setViewTank(
                                                null
                                            )
                                        }
                                        aria-label="Закрыть"
                                    >
                                        ×
                                    </button>
                                </div>

                                <div className="tank-details-content">
                                    <div className="tank-details-info">
                                        <div
                                            className={`details-status ${status.className}`}
                                        >
                                            <span className="details-status-dot" />

                                            {
                                                status.text
                                            }
                                        </div>

                                        <div className="details-main-value">
                                            <span>
                                                Текущий объём топлива
                                            </span>

                                            <strong>
                                                {viewTank.fuel_volume.toLocaleString(
                                                    "ru-RU"
                                                )}

                                                <small>
                                                    л
                                                </small>
                                            </strong>
                                        </div>

                                       <div className="details-metrics">
    <div className="details-metric">
        <span className="details-metric-label">
            Уровень
        </span>

        <strong className="details-metric-value">
            {viewTank.level_m.toFixed(2)} м
        </strong>
    </div>

    <div className="details-metric">
        <span className="details-metric-label">
            Заполнение
        </span>

        <strong className="details-metric-value">
            {Math.round(fillPercent)}%
        </strong>
    </div>

    <div className={`details-metric details-fuel-metric ${fuelClass}`}>
        <span className="details-metric-label">
            Вид жидкости
        </span>

        <strong className="details-metric-value">
            <span className="details-fuel-dot" />
            {viewTank.fuel_type}
        </strong>
    </div>
</div>

                                        <div className="details-level-block">
                                            <div className="details-level-header">
                                                <span>
                                                    Уровень заполнения
                                                </span>

                                                <strong>
                                                    {Math.round(
                                                        fillPercent
                                                    )}
                                                    %
                                                </strong>
                                            </div>

                                            <div className="details-level-track">
                                                <div
                                                    className="details-level-progress"
                                                    style={{
                                                        width: `${fillPercent}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        <div className="details-extra">
                                            <div className="details-extra-item">
                                                <div className="details-extra-icon">
                                                    ◷
                                                </div>

                                                <div>
                                                    <span>
                                                        Дата измерения
                                                    </span>

                                                    <strong>
                                                        {
                                                            viewTank.measurement_date
                                                        }
                                                    </strong>
                                                </div>
                                            </div>

                                            <div className="details-extra-item">
                                                <div className="details-extra-icon">
                                                    #
                                                </div>

                                                <div>
                                                    <span>
                                                        Идентификатор
                                                    </span>

                                                    <strong>
                                                        #
                                                        {
                                                            viewTank.id
                                                        }
                                                    </strong>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="details-tank-area">
                                        <div className="details-tank-glow" />

                                        <div className="details-tank">
                                            <div className="details-tank-top">
                                                <div />
                                            </div>

                                            <div className="details-tank-cylinder">
                                                <div
                                                    className="details-liquid"
                                                    style={{
                                                        height: `${Math.max(
                                                            fillPercent,
                                                            2
                                                        )}%`,
                                                    }}
                                                >
                                                    <div className="details-wave" />

                                                    <div className="details-wave details-wave-two" />

                                                    <div className="details-liquid-shine" />

                                                    <div className="details-bubbles">
                                                        <span className="details-bubble" />
                                                        <span className="details-bubble" />
                                                        <span className="details-bubble" />
                                                        <span className="details-bubble" />
                                                        <span className="details-bubble" />
                                                    </div>
                                                </div>

                                                <div className="details-glass-shine" />

                                                <div className="details-tank-highlight" />
                                            </div>

                                            <div className="details-tank-bottom">
                                                <div />
                                            </div>

                                            <div className="details-tank-legs">
                                                <span />
                                                <span />
                                            </div>

                                            <div className="details-tank-percent">
                                                <strong>
                                                    {Math.round(
                                                        fillPercent
                                                    )}
                                                    %
                                                </strong>

                                                <span>
                                                    заполнения
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })()}
                </div>
            )}
        </>
    );
}