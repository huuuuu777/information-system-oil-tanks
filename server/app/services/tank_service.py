from app.models.tank import Tank
from app.models.refuel_history import RefuelHistory
from app.models.fuel_transfer import FuelTransfer
from sqlalchemy import select, desc, func 
from sqlalchemy.orm import selectinload, joinedload
from app.services.exceptions import TankValidationError, TankNameConflictError, DestinationTankNotFoundError, SourceTankNotFoundError
from sqlalchemy.exc import IntegrityError

def get_all_tanks(
        session,
        fuel_type,
        min_volume,
        max_volume,
        skip,
        limit):

    if fuel_type is None:
        statement = select(Tank).where(
        Tank.fuel_volume >= min_volume,
        Tank.fuel_volume <= max_volume)
    else:
        statement = select(Tank).where(
            Tank.fuel_type == fuel_type,
            Tank.fuel_volume >= min_volume,
            Tank.fuel_volume <= max_volume)

    
        
    result = session.execute(
        statement
        .order_by(Tank.fuel_volume)
        .offset(skip)
        .limit(limit)
        )

    return result.scalars().all()

def get_tank_by_id(
    session,
    tank_id,
    
    ):

    statement = select(Tank).where(Tank.id == tank_id)
    result = session.execute(statement)

    tank = result.scalar_one_or_none() 

    return tank


def get_refuel_history(
        tank_id,
        session,
        skip,
        limit
    ):
    tank = (select(RefuelHistory).where(RefuelHistory.tank_id == tank_id)
    .options(joinedload(RefuelHistory.tank))
    .order_by(desc(RefuelHistory.created_at), desc(RefuelHistory.id))
    .offset(skip).limit(limit))
    statement = select(func.count()).select_from(RefuelHistory).where(
        RefuelHistory.tank_id == tank_id
    )
    search = select(Tank).where(Tank.id == tank_id)
    res_search = session.execute(search)
    existing_tank = res_search.unique().scalar_one_or_none()

    if existing_tank is None:
        return None
    
    res_tank = session.execute(tank)
    result = res_tank.scalars().all()
    total = session.execute(statement).scalar_one() 

    return result, total


def get_refuel_and_history(tank_id, session, refuel_history_id):
    tank = select(Tank).where(Tank.id == tank_id)
    state_tank = session.execute(tank)
    existing_tank = state_tank.scalar_one_or_none()
    
    if existing_tank is None:
        return None
    
    
    ref = select(RefuelHistory).where(RefuelHistory.tank_id == tank_id,
        RefuelHistory.id == refuel_history_id).options(joinedload(RefuelHistory.tank))
    state_ref = session.execute(ref)
    existing_ref = state_ref.scalar_one_or_none()

    if existing_ref is None:
        return None

    return existing_ref

    
def get_tank_statistics(session):
    statement = select(
        func.count(Tank.id).label('total_tanks'),
        func.coalesce(func.sum(Tank.fuel_volume), 0).label('total_fuel_volume'),
        func.coalesce(func.avg(Tank.fuel_volume), 0).label('average_fuel_volume'),
        func.coalesce(func.max(Tank.fuel_volume), 0).label('max_fuel_volume'),
        func.coalesce(func.min(Tank.fuel_volume), 0).label('min_fuel_volume')
    )

    result = session.execute(statement)
    statistics = result.one()

    return {
        'total_tanks': statistics.total_tanks,
        'total_fuel_volume': statistics.total_fuel_volume,
        'average_fuel_volume': statistics.average_fuel_volume,
        'max_fuel_volume': statistics.max_fuel_volume,
        'min_fuel_volume': statistics.min_fuel_volume
    }


def get_statistics_by_fuel(session, min_total_volume):
    statement = select(
        Tank.fuel_type,
        func.count(Tank.id).label('total_tanks'),
        func.coalesce(func.sum(Tank.fuel_volume), 0).label('total_fuel_volume'),
        func.coalesce(func.avg(Tank.fuel_volume), 0).label('average_fuel_volume')
    ).group_by(Tank.fuel_type)

    if min_total_volume is not None:
        statement = statement.having(func.coalesce(func.sum(Tank.fuel_volume), 0) 
                                    >= min_total_volume)

    statement = statement.order_by(func.sum(Tank.fuel_volume).desc())

    result = session.execute(statement)

    statistics = result.all()
    
    return statistics
        

def get_refuel_statistics(session):
    statement = select(
        Tank.id.label('tank_id'),
        Tank.name.label('tank_name'),
        func.count(RefuelHistory.id).label('refuel_count'),
        func.coalesce(func.sum(RefuelHistory.volume), 0).label('total_refuel_volume')
    ).outerjoin(RefuelHistory, Tank.id == RefuelHistory.tank_id
        ).group_by(Tank.id, Tank.name
            ).order_by(desc('total_refuel_volume'))

    result = session.execute(statement)
    statistics = result.all()

    return statistics


def get_tanks_above_average(session):
    above_average = (select(func.avg(Tank.fuel_volume)).scalar_subquery())

    statement = select(Tank).where(Tank.fuel_volume > above_average).order_by(Tank.fuel_volume.desc())

    result = session.execute(statement)
    tanks = result.scalars().all()

    return tanks


def tank_name(tank_id, session):
    statement = select(Tank.name).where(Tank.id == tank_id)
    result = session.execute(statement)
    tank = result.scalar_one_or_none()


    return tank

def discr(session):
    statement = select(Tank).where(Tank.description != None)
    result = session.execute(statement)
    tank = result.scalars().all()

    return tank

def upload_tank(tank_id, session):
    statement = select(
        Tank.name,
        Tank.fuel_type,
        Tank.fuel_volume,
        Tank.capacity_m3).where(Tank.id == tank_id)
    result = session.execute(statement)
    tank = result.one_or_none()

    if tank is None:
        return None

    return {
        'name': tank.name,
        'fuel_type': tank.fuel_type,
        'fuel_volume': tank.fuel_volume,
        'capacity_m3': tank.capacity_m3
    }

def create_tank(session, tank):
    new_tank = Tank(
            name = tank.name,
            measurement_date = tank.measurement_date,
            level_m = tank.level_m,
            fuel_type = tank.fuel_type,
            fuel_volume = tank.fuel_volume,
            capacity_m3 = tank.capacity_m3
              
        )
    try:

        session.add(new_tank)
        session.commit()
        session.refresh(new_tank)

        return new_tank
    except IntegrityError as error:
        session.rollback()
        if error.orig.diag.constraint_name == 'uq_tanks_name':

            raise TankNameConflictError
        raise


def refuel(tank_id, session, volume):
    statement = select(Tank).where(Tank.id == tank_id)
    result = session.execute(statement)

    existing_tank = result.scalar_one_or_none()

    if existing_tank is None:
        return None 

    if existing_tank.capacity_m3 is None:
        raise TankValidationError(
            'Невозможно выполнить заправку: вместимость ёмкости не указана'
        )

    if existing_tank.fuel_volume + volume > existing_tank.capacity_m3:
        session.rollback()
        raise TankValidationError(
            'Новое значение превышает вместимость'
        )
    existing_tank.fuel_volume += volume 
    history = RefuelHistory(
        tank_id=existing_tank.id,
        volume=volume
    )


    session.add(history)

    session.commit()
    session.refresh(existing_tank)

    return existing_tank



def delete_tank(session, tank_id):

    statement = select(Tank).where(Tank.id == tank_id)
    result = session.execute(statement)
    existing_tank = result.scalar_one_or_none()

    if existing_tank is None:
        return None

    session.delete(existing_tank)
    session.commit()

    return existing_tank

def update_tank(tank, tank_id, session):
    statement = select(Tank).where(Tank.id == tank_id)
    result = session.execute(statement)
    existing_tank = result.scalar_one_or_none()

    if existing_tank is None:
        return None

    existing_tank.name = tank.name
    existing_tank.measurement_date = tank.measurement_date
    existing_tank.fuel_type = tank.fuel_type
    existing_tank.fuel_volume = tank.fuel_volume
    existing_tank.level_m = tank.level_m

    try:

        session.commit()
        session.refresh(existing_tank)
    
        return existing_tank

    except IntegrityError as error:
        session.rollback()
        if error.orig.diag.constraint_name == 'uq_tanks_name':
            raise TankNameConflictError

        raise


def partial_tank_update(tank, tank_id, session):
    statement = select(Tank).where(Tank.id == tank_id)
    result = session.execute(statement)
    existing_tank = result.scalar_one_or_none()

    if existing_tank is None:
        return None
    
    updates = tank.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(existing_tank, field, value)


    if (existing_tank.capacity_m3 is not None 
        and existing_tank.fuel_volume > existing_tank.capacity_m3):
        session.rollback()
        raise TankValidationError(
            'Объем топлива превышает вместимость'
        )
    if (existing_tank.capacity_m3 is not None
         and existing_tank.level_m > existing_tank.capacity_m3):
        session.rollback()
        raise TankValidationError(
            'Уровень превышает вместимость'
        )
    
    try:
    
        session.commit()
        session.refresh(existing_tank)
    
        return existing_tank
    except IntegrityError as error:
        session.rollback()
        if error.orig.diag.constraint_name == 'uq_tanks_name':
            raise TankNameConflictError

        raise 


def transfer_fuel(source_tank_id, destination_tank_id, volume, session):


    if source_tank_id != destination_tank_id:

        try:

            if volume <= 0:
                raise TankValidationError(
                    'Объем должен быть больше нуля'
                )

            if source_tank_id < destination_tank_id:
            
                statement_source = select(Tank).where(Tank.id == source_tank_id).with_for_update()
                result_source = session.execute(statement_source)

                statement_destination = select(Tank).where(Tank.id == destination_tank_id).with_for_update()
                result_destination = session.execute(statement_destination)


            elif source_tank_id > destination_tank_id:
            
                statement_destination = select(Tank).where(Tank.id == destination_tank_id).with_for_update()
                result_destination = session.execute(statement_destination)

                statement_source = select(Tank).where(Tank.id == source_tank_id).with_for_update()
                result_source = session.execute(statement_source)


            existing_source = result_source.scalar_one_or_none()
            existing_destination = result_destination.scalar_one_or_none()

            if existing_source is None:
                raise SourceTankNotFoundError('Исходный резервуар не найден')
        
            if existing_destination is None:
                raise DestinationTankNotFoundError('Конечный резервуар не найден')

            if existing_source.fuel_volume < volume:
                raise TankValidationError(
                    'Невозможно выполнить перелив: остаток меньше необходимого объема'
                )


            if existing_destination.capacity_m3 is None:
                    raise TankValidationError(
                        'Невозможно выполнить перелив: вместимость ёмкости не указана'
                    )
        
            if existing_destination.fuel_volume + volume > existing_destination.capacity_m3:
                raise TankValidationError(
                        'Новое значение превышает вместимость'
                    )
        
            existing_source.fuel_volume -= volume
            existing_destination.fuel_volume += volume 

            transfer = FuelTransfer(
                    source_tank_id=existing_source.id,
                    destination_tank_id=existing_destination.id,
                    volume=volume
                )

            session.add(transfer)
            session.commit()

            return transfer

        except Exception:
            session.rollback()
            raise
    
    else:
        raise TankValidationError(
            'Нельзя выбрать два одинаковых резервуара'
        )
