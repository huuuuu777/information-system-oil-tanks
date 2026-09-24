interface SidebarProps {
    activePage: string;
    onPageChange: (page: string) => void;
}

export default function Sidebar({
    activePage,
    onPageChange,
}: SidebarProps) {
    return (
        <aside className="sidebar">
            <div className="logo">
                <div className="logo-icon">O</div>

                <div>
                    <div className="logo-title">OilControl</div>
                    <div className="logo-subtitle">Tank Management</div>
                </div>
            </div>

            <div className="sidebar-section">
                <div className="sidebar-label">МЕНЮ</div>

                <button
                    className={`nav-item ${
                        activePage === "dashboard" ? "active" : ""
                    }`}
                    onClick={() => onPageChange("dashboard")}
                >
                    <span className="nav-icon">▦</span>
                    Обзор
                </button>

                <button
                    className={`nav-item ${
                        activePage === "tanks" ? "active" : ""
                    }`}
                    onClick={() => onPageChange("tanks")}
                >
                    <span className="nav-icon">◉</span>
                    Резервуары
                </button>
            </div>

            <div className="sidebar-section">
                <div className="sidebar-label">СИСТЕМА</div>

                <button
                    className={`nav-item ${
                        activePage === "settings" ? "active" : ""
                    }`}
                    onClick={() => onPageChange("settings")}
                >
                    <span className="nav-icon">⚙</span>
                    Настройки
                </button>
            </div>

            <div className="sidebar-bottom">
                <div className="server-status">
                    <span className="status-dot"></span>

                    <div>
                        <div className="server-status-title">
                            Сервер подключен
                        </div>

                        <div className="server-status-subtitle">
                            API работает
                        </div>
                    </div>
                </div>

                <div className="version">
                    OilControl v1.0
                </div>
            </div>
        </aside>
    );
}