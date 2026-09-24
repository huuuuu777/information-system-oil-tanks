import { useEffect, useState } from "react";
import type { Tank, TankForm } from "../types";

interface TankModalProps {
    isOpen: boolean;
    tank: Tank | null;
    onClose: () => void;
    onSubmit: (form: TankForm) => Promise<void>;
}

const emptyForm: TankForm = {
    name: "",
    measurement_date: "",
    level_m: "",
    fuel_type: "",
    fuel_volume: "",
};

export default function TankModal({
    isOpen,
    tank,
    onClose,
    onSubmit,
}: TankModalProps) {
    const [form, setForm] = useState<TankForm>(emptyForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (tank) {
            setForm({
                name: tank.name,
                measurement_date: tank.measurement_date,
                level_m: String(tank.level_m),
                fuel_type: tank.fuel_type,
                fuel_volume: String(tank.fuel_volume),
            });
        } else {
            setForm(emptyForm);
        }

        setError("");
    }, [tank, isOpen]);

    if (!isOpen) {
        return null;
    }

    const updateField = (
        field: keyof TankForm,
        value: string
    ) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();

        if (!form.name.trim()) {
            setError("Введите название резервуара");
            return;
        }

        if (!form.measurement_date) {
            setError("Укажите дату измерения");
            return;
        }

        if (!form.level_m || Number(form.level_m) < 0) {
            setError("Укажите корректный уровень");
            return;
        }

        if (!form.fuel_type.trim()) {
            setError("Укажите тип топлива");
            return;
        }

        if (!form.fuel_volume || Number(form.fuel_volume) < 0) {
            setError("Укажите корректный объём");
            return;
        }

        try {
            setLoading(true);
            setError("");

            await onSubmit(form);
            onClose();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Не удалось сохранить резервуар"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="modal-overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div className="modal">
                <div className="modal-header">
                    <div>
                        <div className="modal-icon">◉</div>

                        <div>
                            <h2>
                                {tank
                                    ? "Редактирование резервуара"
                                    : "Новый резервуар"}
                            </h2>

                            <p>
                                Заполните данные резервуара
                            </p>
                        </div>
                    </div>

                    <button
                        className="modal-close"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={submit}>
                    <div className="form-grid">
                        <div className="form-group full">
                            <label>
                                Название резервуара
                            </label>

                            <input
                                value={form.name}
                                onChange={(e) =>
                                    updateField(
                                        "name",
                                        e.target.value
                                    )
                                }
                                placeholder="Например: Резервуар №1"
                            />
                        </div>

                        <div className="form-group">
                            <label>
                                Дата измерения
                            </label>

                            <input
                                type="date"
                                value={form.measurement_date}
                                onChange={(e) =>
                                    updateField(
                                        "measurement_date",
                                        e.target.value
                                    )
                                }
                            />
                        </div>

                        <div className="form-group">
                            <label>
                                Тип топлива
                            </label>

                            <select
                                value={form.fuel_type}
                                onChange={(e) =>
                                    updateField(
                                        "fuel_type",
                                        e.target.value
                                    )
                                }
                            >
                                <option value="">
                                    Выберите тип
                                </option>

                                <option value="Бензин">
                                    Бензин
                                </option>

                                <option value="Дизель">
                                    Дизельное топливо
                                </option>

                                <option value="Мазут">
                                    Мазут
                                </option>

                                <option value="Керосин">
                                    Керосин
                                </option>

                                <option value="Нефть">
                                    Нефть
                                </option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label>
                                Уровень, м
                            </label>

                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.level_m}
                                onChange={(e) =>
                                    updateField(
                                        "level_m",
                                        e.target.value
                                    )
                                }
                                placeholder="0.00"
                            />
                        </div>

                        <div className="form-group">
                            <label>
                                Объём топлива, л
                            </label>

                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.fuel_volume}
                                onChange={(e) =>
                                    updateField(
                                        "fuel_volume",
                                        e.target.value
                                    )
                                }
                                placeholder="0"
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="form-error">
                            ⚠ {error}
                        </div>
                    )}

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={onClose}
                        >
                            Отмена
                        </button>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={loading}
                        >
                            {loading
                                ? "Сохранение..."
                                : tank
                                ? "Сохранить изменения"
                                : "Добавить резервуар"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}