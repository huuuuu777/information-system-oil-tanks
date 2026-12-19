from pydantic import (BaseModel, ConfigDict, Field)
from datetime import datetime
from decimal import Decimal

class FuelTransferCreate(BaseModel):
    source_tank_id: int
    destination_tank_id: int
    volume: Decimal = Field(gt=0)


class FuelTransferResponse(BaseModel):
    id: int
    source_tank_id: int
    destination_tank_id: int
    volume: Decimal
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)    