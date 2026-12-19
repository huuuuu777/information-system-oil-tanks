from sqlalchemy import String, Float, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship
from decimal import Decimal

from app.database import Base

class Tank(Base):
    __tablename__ = 'tanks'

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    measurement_date: Mapped[str]
    level_m: Mapped[float]
    fuel_type: Mapped[str] = mapped_column(String(50))
    fuel_volume: Mapped[Decimal] = mapped_column(Numeric(12, 3))
    description: Mapped[str | None]
    capacity_m3: Mapped[Decimal | None] = mapped_column(Numeric(12, 3))

    refuel_history: Mapped[list['RefuelHistory']] = relationship(
        back_populates='tank'
    )