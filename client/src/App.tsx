
import { useEffect, useState } from "react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";

import {
    createTank,
    deleteTank,
    getTanks,
    updateTank,
} from "./api/api";

import type { Tank, TankForm } from "./types";

function App() {
    const [activePage, setActivePage] =
        useState("dashboard");

    const [tanks, setTanks] = useState<Tank[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    /*
     * Загрузка резервуаров с сервера
     */
    const loadTanks = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getTanks();

            setTanks(data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Не удалось получить данные с сервера"
            );
        } finally {
            setLoading(false);
        }
    };

    /*
     * Загружаем данные при запуске приложения
     */
    useEffect(() => {
        loadTanks();
    }, []);

    /*
     * Добавление резервуара
     */
    const handleAdd = async (form: TankForm) => {
        await createTank(form);

        await loadTanks();
    };

    /*
     * Редактирование резервуара
     */
    const handleEdit = async (
        id: number,
        form: TankForm
    ) => {
        await updateTank(id, form);

        await loadTanks();
    };

    /*
     * Удаление резервуара
     */
    const handleDelete = async (id: number) => {
        await deleteTank(id);

        await loadTanks();
    };

    /*
     * Открытие окна добавления резервуара.
     *
     * Dashboard слушает событие "open-add-tank"
     * и самостоятельно открывает свою модалку.
     */
    const handleOpenAddTank = () => {
        window.dispatchEvent(
            new CustomEvent("open-add-tank")
        );
    };

    return (
        <div className="app">
            {/* Левая панель */}
            <Sidebar
                activePage={activePage}
                onPageChange={setActivePage}
            />

            {/* Основная часть приложения */}
            <main className="main">
                {/* Верхняя панель */}
                <Header
                    onAddTank={handleOpenAddTank}
                />

                {/* Содержимое страницы */}
                <div className="page-content">
                    {activePage === "dashboard" && (
                        <Dashboard
                            tanks={tanks}
                            loading={loading}
                            error={error}
                            onAdd={handleAdd}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    )}

                    {activePage === "tanks" && (
                        <Dashboard
                            tanks={tanks}
                            loading={loading}
                            error={error}
                            onAdd={handleAdd}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    )}

                    {activePage === "settings" && (
                        <section className="content-card settings-card">
                            <div className="content-card-header">
                                <div>
                                    <h2>Настройки</h2>

                                    <p>
                                        Параметры подключения
                                        клиента к серверу
                                    </p>
                                </div>
                            </div>

                            <div className="settings-row">
                                <div>
                                    <strong>
                                        Backend API
                                    </strong>

                                    <p>
                                        Адрес сервера
                                        задаётся через
                                        переменную
                                        VITE_API_URL
                                    </p>
                                </div>

                                <span className="settings-badge">
                                    REST API
                                </span>
                            </div>

                            <div className="settings-row">
                                <div>
                                    <strong>
                                        Архитектура
                                    </strong>

                                    <p>
                                        React-клиент и
                                        Python-сервер
                                        работают независимо
                                    </p>
                                </div>

                                <span className="settings-badge green">
                                    Активно
                                </span>
                            </div>

                            <div className="settings-row">
                                <div>
                                    <strong>
                                        Состояние соединения
                                    </strong>

                                    <p>
                                        Данные загружаются
                                        через HTTP API
                                    </p>
                                </div>

                                <span
                                    className={`settings-badge ${
                                        error
                                            ? ""
                                            : "green"
                                    }`}
                                >
                                    {error
                                        ? "Ошибка"
                                        : "Подключено"}
                                </span>
                            </div>
                        </section>
                    )}
                </div>
            </main>
        </div>
    );
}

export default App;
