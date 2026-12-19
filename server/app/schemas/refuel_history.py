from pydantic import (BaseModel, ConfigDict, AliasPath, Field)
from datetime import datetime
from decimal import Decimal

class HistoryResponse(BaseModel):
    id: int
    tank_id: int
    tank_name: str = Field(validation_alias=AliasPath('tank', 'name'))
    volume: Decimal
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class PaginationHistory(BaseModel):
    items: list[HistoryResponse]
    total: int
    skip: int
    limit: int

    model_config = ConfigDict(from_attributes=True)