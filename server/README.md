# Запуск API

Для локального запуска нужны Python, PostgreSQL и пользователь с правом создавать таблицы в выбранной базе. Команды ниже рассчитаны на PowerShell и Python 3.14. Начните в корне репозитория.

## 1. Создайте окружение

```powershell
Set-Location server
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Остальные команды выполняйте из `server/`. В Linux и macOS вместо `.\.venv\Scripts\python.exe` используйте `./.venv/bin/python`.

## 2. Подключите PostgreSQL

Создайте базу `oil_tanks` в PostgreSQL. В каталоге `server/` создайте файл `.env` и укажите свои реквизиты подключения вместо `USER` и `PASSWORD`.

```dotenv
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@localhost:5432/oil_tanks
```

Приложение и Alembic по умолчанию используют `DATABASE_URL`. Если миграции выполняет другая роль, укажите для неё `ALEMBIC_DATABASE_URL` с адресом той же базы. Файл `.env` исключён из Git.

## 3. Примените миграции и запустите сервер

```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Откройте [Swagger UI](http://127.0.0.1:8000/docs) для отправки запросов или [ReDoc](http://127.0.0.1:8000/redoc) для чтения спецификации.

## 4. Создайте два резервуара и перелейте топливо

1. В Swagger UI выберите `POST /create_tank` → **Try it out**, вставьте JSON ниже и нажмите **Execute**. Запишите `id` из ответа.
2. Повторите запрос с именем `Tank-B`, уровнем `0` и объёмом `"0.000"`. Вместимость оставьте прежней.
3. Выполните [пример перелива](../README.md#пример-перелива), подставив полученные ID. Проверьте остатки через `GET /get_tank/{tank_id}`.

```json
{
  "name": "Tank-A",
  "measurement_date": "2026-12-20",
  "level_m": 12,
  "fuel_type": "Diesel",
  "fuel_volume": "3000.000",
  "capacity_m3": "5000.000"
}
```

[Устройство приложения](app/README.md) · [Миграции](alembic/README.md) · [Запуск тестов в отдельной базе](tests/README.md)
