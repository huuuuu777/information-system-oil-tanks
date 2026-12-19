# Интеграционные тесты

Тестам нужна **отдельная база PostgreSQL**. Тест конкурентных операций открывает несколько соединений и фиксирует изменения. Используйте пустую базу без рабочих данных.

## Запуск

[Настройте сервер](../README.md) и создайте базу `oil_tanks_test`. Откройте отдельное окно PowerShell в каталоге `server/`. Замените `USER` и `PASSWORD` своими реквизитами. Команды направляют приложение, миграции и тесты в одну тестовую базу только в этом окне.

```powershell
.\.venv\Scripts\python.exe -m pip install pytest httpx
$env:TEST_DATABASE_URL = "postgresql+psycopg://USER:PASSWORD@localhost:5432/oil_tanks_test"
$env:DATABASE_URL = $env:TEST_DATABASE_URL
$env:ALEMBIC_DATABASE_URL = $env:TEST_DATABASE_URL
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m pytest tests -q
```

## Покрытие

| Файл | Что проверяет |
| --- | --- |
| [test_tank_validation.py](test_tank_validation.py) | Граничные значения полей и ошибки при создании резервуара |
| [test_refuel_history.py](test_refuel_history.py) | Историю конкретного резервуара и запросы к отсутствующему резервуару |
| [test_transfer_concurrency.py](test_transfer_concurrency.py) | Два потока запрашивают 2 700 и 700 м³ при остатке 3 000 м³. Должен пройти один перелив, а запись о нём должна совпасть с остатками |

Часть проверок истории заправок ожидает список на верхнем уровне ответа. Текущий API возвращает [объект страницы](../app/schemas/refuel_history.py) со списком в поле `items`. Эти проверки требуют обновления.
