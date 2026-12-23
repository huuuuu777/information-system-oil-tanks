from pydantic import (BaseModel, ConfigDict, Field,
                    field_validator, ValidationInfo, model_validator)
from fastapi import Query
from datetime import date
from decimal import Decimal

class TankBase(BaseModel):
    
    name: str = Field(min_length=1, max_length=100)
    measurement_date: date
    level_m: float = Field(ge=0)
    fuel_type: str = Field(min_length=1, max_length=50)
    fuel_volume: Decimal = Field(ge=0)
    capacity_m3: Decimal | None = Field(default=None, ge=0)

    @field_validator('name', 'fuel_type')
    @classmethod
    def validate_str(cls, value, info: ValidationInfo):
        check = value.strip()
        if not check:
            raise ValueError(
                f'Ошибка в поле {info.field_name}'
            )
        
        return check
    
    @model_validator(mode='after')
    def validate_fuel_volume(self):
        if self.capacity_m3 is not None and self.fuel_volume > self.capacity_m3:
            raise ValueError(
                'Ошибка значений'
            )
        
        return self

            




class TankResponse(BaseModel):

    id: int
    name: str
    measurement_date: str
    level_m: float
    fuel_type: str
    fuel_volume: Decimal
    description: str | None = None
    capacity_m3: Decimal | None = None

    model_config = ConfigDict(from_attributes=True)

class UploadResponse(BaseModel):
    name: str
    fuel_type: str
    fuel_volume: Decimal
    capacity_m3: Decimal | None = None

class NameResponce(BaseModel):
    name: str

class TankCreate(TankBase):
    pass

class TankUpdate(TankBase):

    pass

class TankRefuel(BaseModel):
    fuel_volume: Decimal | None = None

class TankPatch(BaseModel):
    name: str | None = None
    measurement_date: str | None = None
    level_m: float | None = None
    fuel_type: str | None = None
    fuel_volume: Decimal | None = None
    description: str | None = None
    capacity_m3: Decimal | None = None


class TankStatistics(BaseModel):
    total_tanks: int
    total_fuel_volume: Decimal
    average_fuel_volume: Decimal
    max_fuel_volume: Decimal
    min_fuel_volume: Decimal


class FuelTypeStatistics(BaseModel):
    fuel_type: str
    total_tanks: int
    total_fuel_volume: Decimal
    average_fuel_volume: Decimal

class TankRefuelStatistics(BaseModel):
    tank_id: int
    tank_name: str
    refuel_count: int
    total_refuel_volume: Decimal

class TankRead(TankBase):
    id: int

    model_config = ConfigDict(from_attributes=True)