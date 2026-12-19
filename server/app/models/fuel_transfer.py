from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import ForeignKey, DateTime, Numeric
from datetime import datetime, timezone
from decimal import Decimal

from app.database import Base
from app.models.tank import Tank

class FuelTransfer(Base):

    __tablename__ = 'fuel_transfer'

    id: Mapped[int] = mapped_column(primary_key=True)
    source_tank_id: Mapped[int] = mapped_column(ForeignKey('tanks.id'))
    destination_tank_id: Mapped[int] = mapped_column(ForeignKey('tanks.id'))
    volume: Mapped[Decimal] = mapped_column(Numeric(12, 3))
    created_at: Mapped[datetime] = mapped_column(
            DateTime(timezone=True),
            default=lambda: datetime.now(timezone.utc))

    source_tank: Mapped['Tank'] = relationship(
        foreign_keys=[source_tank_id]
    )
    destination_tank: Mapped['Tank'] = relationship(
        foreign_keys=[destination_tank_id]
    )