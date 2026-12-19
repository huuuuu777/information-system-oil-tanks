# Миграции PostgreSQL

[env.py](env.py) загружает модели SQLAlchemy и передаёт их метаданные Alembic. Для подключения используется `ALEMBIC_DATABASE_URL`, а если переменная отсутствует — `DATABASE_URL`. При импорте приложения требуется `DATABASE_URL` даже при отдельной настройке Alembic.

После [настройки окружения](../README.md) выполните команды из каталога `server/`.

```powershell
.\.venv\Scripts\python.exe -m alembic current
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m alembic current
```

Первая команда показывает текущую ревизию базы, вторая применяет недостающие миграции, третья позволяет проверить результат. Для новой базы до первого запуска миграций номер ревизии отсутствует.

[История схемы](versions/README.md) · [Конфигурация](../alembic.ini) · [Модели](../app/models/README.md)
