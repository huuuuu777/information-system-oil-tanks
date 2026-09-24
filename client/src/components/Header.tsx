
interface HeaderProps {
    onAddTank: () => void;
}

export default function Header({ onAddTank }: HeaderProps) {
    return (
        <header className="header">
            <div>
                <div className="breadcrumb">
                    Главная <span>/</span> Мониторинг
                </div>

                <h1>Мониторинг резервуаров</h1>

                <p>
                    Управление состоянием и запасами нефтепродуктов
                </p>
            </div>

            <div className="header-actions">



            </div>
        </header>
    );
}