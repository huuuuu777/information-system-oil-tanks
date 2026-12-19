import os
from dotenv import load_dotenv
import pytest

from sqlalchemy import create_engine, select, delete
from sqlalchemy.orm import sessionmaker
from datetime import date
from decimal import Decimal


from app.models.tank import Tank
from app.models.fuel_transfer import FuelTransfer
from app.services.exceptions import TankValidationError

from app.services.tank_service import transfer_fuel
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

load_dotenv()
TEST_DATABASE_URL = os.getenv('TEST_DATABASE_URL')

if not TEST_DATABASE_URL:
    raise RuntimeError('TEST_DATABASE_URL не задан')


test_engine = create_engine(TEST_DATABASE_URL)

TestLockSession = sessionmaker(
        bind=test_engine,
        autoflush=False,
        autocommit=False,
    )

today = date.today()

@pytest.fixture
def transfer_tanks():
    session = TestLockSession()

    try:

        tankA = Tank(
            name='Tank-A',
            measurement_date=today.isoformat(),
            level_m=12.0,
            fuel_type='Diesel',
            fuel_volume=Decimal('3000.000'),
            capacity_m3=Decimal('5000.000')
        )

        tankB = Tank(
            name='Tank-B',
            measurement_date=today.isoformat(),
            level_m=11.0,
            fuel_type='Diesel',
            fuel_volume=Decimal('0.000'),
            capacity_m3=Decimal('5000.000')
        )

        tankC = Tank(
            name='Tank-C',
            measurement_date=today.isoformat(),
            level_m=11.0,
            fuel_type='Diesel',
            fuel_volume=Decimal('0.000'),
            capacity_m3=Decimal('5000.000')
        )

        session.add_all([tankA, tankB, tankC])

        session.commit()

        session.refresh(tankA)
        session.refresh(tankB)
        session.refresh(tankC)

        yield tankA, tankB, tankC

    finally:

        try:

            statement = delete(FuelTransfer).where(FuelTransfer.source_tank_id == tankA.id)
            statement1 = delete(Tank).where(Tank.id.in_([tankA.id, tankB.id, tankC.id]))
            

            session.execute(statement)
            session.execute(statement1)
            session.commit()

        except Exception:
            session.rollback()
            raise 
        
        finally:
            session.close()


def make_transfer(source_id, destination_id, volume, barrier):

    session = TestLockSession()
    
    try:

        barrier.wait()
        
        transfer = transfer_fuel(
            source_tank_id=source_id,
            destination_tank_id=destination_id,
            volume=volume,
            session=session
        )

        
        return transfer

    finally:
        session.close()


def test_transfer_concurrency(transfer_tanks):

    success_count = 0

    barrier = Barrier(2)

    tankA, tankB, tankC = transfer_tanks

    with ThreadPoolExecutor(max_workers=2) as executor:
        transfer1 = executor.submit(make_transfer, tankA.id, tankB.id, Decimal('2700.000'), barrier)
        transfer2 = executor.submit(make_transfer, tankA.id, tankC.id, Decimal('700.000'), barrier)

        try:
            
            execute1 = transfer1.result()
            print(execute1)
            success_count += 1
    
        except TankValidationError as error:
            print(error)
    

        try:

            execute2 = transfer2.result()
            print(execute2)
            success_count += 1

        except TankValidationError as error:
            print(error)

        

    with TestLockSession() as session:
        statement = select(FuelTransfer).where(FuelTransfer.source_tank_id == tankA.id)
        statement1 = select(Tank).where(Tank.id == tankA.id)
        statement2 = select(Tank).where(Tank.id == tankB.id)
        statement3 = select(Tank).where(Tank.id == tankC.id)

        exect = session.execute(statement)
        exect1 = session.execute(statement1)
        exect2 = session.execute(statement2)
        exect3 = session.execute(statement3)

        transfers = exect.scalars().all()
        result1 = exect1.scalar_one()
        result2 = exect2.scalar_one()
        result3 = exect3.scalar_one()

        print(result1.fuel_volume)
        print(result2.fuel_volume)
        print(result3.fuel_volume)

        assert success_count == 1
        assert len(transfers) == 1
        
        assert result1.fuel_volume + result2.fuel_volume + result3.fuel_volume == Decimal('3000.000')
        if result1.fuel_volume == Decimal('300.000') and (transfers[0].source_tank_id == tankA.id and 
                transfers[0].destination_tank_id == tankB.id) and transfers[0].volume == Decimal('2700.000'):
            assert result2.fuel_volume == Decimal('2700.000')
            assert result3.fuel_volume == Decimal('0.000')
        elif result1.fuel_volume == Decimal('2300.000') and(transfers[0].source_tank_id == tankA.id and
                transfers[0].destination_tank_id == tankC.id) and transfers[0].volume == Decimal('700.000'):
            assert result2.fuel_volume == Decimal('0.000')
            assert result3.fuel_volume == Decimal('700.000')
        else:
            assert False, 'Получено неожиданное распределение топлива'
