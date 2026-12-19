from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import ForeignKey, DateTime, Numeric
from datetime import datetime, timezone
from decimal import Decimal

from app.database import Base



class RefuelHistory(Base):

    __tablename__ = 'refuel_history'

    id: Mapped[int] = mapped_column(primary_key=True)
    tank_id: Mapped[int] =  mapped_column(ForeignKey('tanks.id'))
    volume: Mapped[Decimal] = mapped_column(Numeric(12, 3))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc))

    tank: Mapped['Tank'] = relationship(
        back_populates='refuel_history'
    )