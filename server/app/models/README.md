# Модели SQLAlchemy

| Модель | Таблица | Данные |
| --- | --- | --- |
| [Tank](tank.py) | `tanks` | Уникальное имя, дата замера, уровень, вид и объём топлива, вместимость, описание |
| [RefuelHistory](refuel_history.py) | `refuel_history` | Резервуар, объём и время заправки |
| [FuelTransfer](fuel_transfer.py) | `fuel_transfer` | Источник, получатель, объём и время перелива |

Одна запись о переливе дважды ссылается на `tanks.id`. В модели связь `source_tank` использует ключ `source_tank_id`, а `destination_tank` — `destination_tank_id`.

Объём топлива и вместимость хранятся в `NUMERIC(12, 3)`. В Python им соответствует `Decimal`. Уровень `level_m` измеряется в метрах.

[Изменения схемы базы](../../alembic/README.md)
