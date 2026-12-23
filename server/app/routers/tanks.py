from fastapi import APIRouter, Depends, HTTPException, Response, Query
from sqlalchemy import text, select, func
from sqlalchemy.orm import Session
from decimal import Decimal

from app.models.tank import Tank
from app.services.exceptions import SourceTankNotFoundError, DestinationTankNotFoundError
from app.schemas.tank import (TankResponse, TankCreate, TankUpdate,
TankRead, NameResponce, UploadResponse, TankPatch, TankRefuel, TankStatistics, FuelTypeStatistics,
TankRefuelStatistics)
from app.schemas.fuel_transfer import FuelTransferCreate, FuelTransferResponse
from app.schemas.refuel_history import HistoryResponse, PaginationHistory
from app.database import get_session
from app.services.tank_service import (get_tank_by_id, 
    create_tank as create_new_tank,
    delete_tank as delete_tank_by_id,
    update_tank as update_tank_by_id,
    get_all_tanks, tank_name,
    discr,
    upload_tank as info_upload,
    partial_tank_update,
    refuel,
    get_refuel_history,
    get_refuel_and_history,
    transfer_fuel,
    get_tank_statistics,
    get_statistics_by_fuel,
    get_refuel_statistics,
    get_tanks_above_average) 
     
from app.services.exceptions import TankValidationError, TankNameConflictError

router = APIRouter()


@router.get('/get_tanks/filter/skip/limit', response_model=list[TankResponse])
def get_tanks(
    min_volume: Decimal,
    max_volume: Decimal,
    skip: int = Query(0, ge=0),
    limit: int = Query(10, gt=0, le=100),
    fuel_type: str | None = None,
    session: Session = Depends(get_session)):

    
    tanks = get_all_tanks(
        session=session,
        fuel_type=fuel_type,
        min_volume=min_volume,
        max_volume=max_volume,
        skip=skip,
        limit=limit
    )

    

    return tanks

@router.get('/get_tank/{tank_id}', response_model=TankResponse)
def get_tank(
    tank_id: int,
    session: Session = Depends(get_session)):

    tank = get_tank_by_id(
        tank_id=tank_id,
        session=session
    )

    if tank is None:
        raise HTTPException(
            status_code=404,
            detail='Tank not found'
        )
    
    return tank

@router.get('/tank_name/{tank_id}', response_model=NameResponce)
def get_name(
    tank_id: int,
    session: Session = Depends(get_session)
):
    tank = tank_name(
        tank_id=tank_id,
        session=session
    )

    if tank is None:
        raise HTTPException(
           status_code=404,
           detail='Not found' 
        )

    return {'name': tank}


@router.get('/get_description', response_model=list[TankResponse])
def get_description(session: Session = Depends(get_session)):

    tank = discr(
        session=session
    )

    return tank

@router.get('/tank_upload/{tank_id}', response_model=UploadResponse)
def upload_tank(
    tank_id: int,
    session: Session = Depends(get_session)
):
    tank = info_upload(
        tank_id=tank_id,
        session=session
    )

    if tank is None:
        raise HTTPException(
            status_code=404,
            detail='Not found'
        )

    return tank


@router.get('/tank/{tank_id}/refuel-history', response_model=PaginationHistory)
def refuel_history(
    tank_id: int,
    session: Session = Depends(get_session),
    skip: int = Query(0, ge=0),
    limit: int = Query(10, gt=0, le=100),

    ):

    result = get_refuel_history(
        tank_id=tank_id,
        session=session,
        skip=skip,
        limit=limit,
        
    )


    if result is None:
        raise HTTPException(
            status_code=404,
            detail='Tank is not found'
        )

    history, total = result

    response = PaginationHistory(
            items=history,
            total=total,
            skip=skip,
            limit=limit
        )

    

    return response

@router.get('/tank/{tank_id}/refuel-history/{history_id}', response_model=HistoryResponse)
def get_history_by_id(
    tank_id: int,
    history_id: int,
    session: Session = Depends(get_session)
):
    history_by_id = get_refuel_and_history(
        tank_id=tank_id,
        refuel_history_id=history_id,
        session=session
    )

    if history_by_id is None:
        raise HTTPException(
            status_code=404,
            detail='Not found'
        )

    return history_by_id

@router.get('/tanks/statistics', response_model=TankStatistics)
def get_statistics(session: Session = Depends(get_session)):

    result = get_tank_statistics(session=session)

    return result


@router.get('/tanks/statistics/by-fuel', response_model=list[FuelTypeStatistics])
def get_statistics_by_fuel_type(
    min_total_volume: Decimal | None = Query(default=None, ge=0),
    session: Session = Depends(get_session)
):
    result = get_statistics_by_fuel(
        session=session,
        min_total_volume=min_total_volume
    )

    return result


@router.get('/tanks/statistics/refuels', response_model=list[TankRefuelStatistics])
def refuel_statistics(session: Session = Depends(get_session)):

    result = get_refuel_statistics(session=session)

    return result


@router.get('/tanks/above-average', response_model=list[TankResponse])
def above_average_volume(session: Session = Depends(get_session)):

    result = get_tanks_above_average(session=session)

    return result



@router.post('/create_tank', response_model=TankResponse)
def create_tank(
    tank: TankCreate,
    session: Session = Depends(get_session)
    ):
    try:
        new_tank = create_new_tank(
            tank=tank,
            session=session
        )

        return new_tank
    except TankNameConflictError:
        raise HTTPException(
            status_code=409,
            detail='Tank name already exists'
        )


@router.post('/tank_refuel/{tank_id}/refuel', response_model=TankRefuel)
def tank_refuel(
    tank_id: int,
    volume: Decimal = Query(gt=0),
    session: Session = Depends(get_session)
):
    existing_tank = refuel(
        tank_id=tank_id,
        volume=volume,
        session=session
    )

    if existing_tank is None:
        raise HTTPException(
            status_code=404,
            detail='Not found'
        )


    return existing_tank




@router.put('/tank_update/{tank_id}', response_model=TankResponse)
def update_tank(
    tank_id: int,
    tank: TankUpdate,
    session: Session = Depends(get_session)
    ):
    try:
        existing_tank = update_tank_by_id(
            tank_id=tank_id,
            tank=tank,
            session=session
        )

        if existing_tank is None:
                raise HTTPException(
                    status_code=404,
                    detail='Not found'
                )
        
        
        return existing_tank

    except TankNameConflictError:
        raise HTTPException(
            status_code=409,
            detail='Tank name is already exists'
        )

    

@router.patch('/tank_partial_update/{tank_id}', response_model=TankResponse)
def partial_update_tank(
    tank_id: int,
    tank: TankPatch,
    session: Session = Depends(get_session)
    ):
        try:
            result = partial_tank_update(
                tank_id=tank_id,
                tank=tank,
                session=session
            )


            if result is None:
                raise HTTPException(
                    status_code=404,
                    detail='Not found'
                )


            return result
        except TankNameConflictError:
            raise HTTPException(
                status_code=409,
                detail='Tank name is already exists'
            )



@router.delete('/tank_delete/{tank_id}', status_code=204, response_class=Response)
def delete_tank(
    tank_id: int,
    session: Session = Depends(get_session)
):
    existing_tank = delete_tank_by_id(
        tank_id=tank_id,
        session=session
    )

    if existing_tank is None:
        raise HTTPException(
            status_code=404,
            detail='Not found'
        )

    return 


@router.post('/tank/transfer', response_model=FuelTransferResponse)
def transfer(
    transfer_data: FuelTransferCreate,
    session: Session = Depends(get_session)
):
    try:
        existing_operation = transfer_fuel(
            source_tank_id=transfer_data.source_tank_id,
            destination_tank_id=transfer_data.destination_tank_id,
            volume=transfer_data.volume,
            session=session
        )

        return existing_operation
    
    except SourceTankNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )
    except DestinationTankNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )
    except TankValidationError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )






