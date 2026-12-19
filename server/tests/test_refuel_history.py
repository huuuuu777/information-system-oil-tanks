import os
from dotenv import load_dotenv
import pytest
from datetime import datetime
from fastapi.testclient import TestClient
from fastapi import HTTPException
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_session
from app.models.refuel_history import RefuelHistory
from app.schemas.refuel_history import HistoryResponse
from app.models.tank import Tank

load_dotenv()

TEST_DATABASE_URL = os.getenv('TEST_DATABASE_URL')
test_engine = create_engine(TEST_DATABASE_URL)
Base.metadata.create_all(bind=test_engine)

TestingSessionLocal = sessionmaker(
    bind=test_engine,
    autoflush=False,
    autocommit=False,
)
def make_override(connection):
    def override_get_session():
    
        session = TestingSessionLocal(
            bind=connection,
            join_transaction_mode='create_savepoint'
            )

        try:
            yield session
    
        finally:
            session.close()

    return override_get_session

@pytest.fixture
def override_session_dependency(test_connection):
    previous_override = app.dependency_overrides.get(get_session)
    app.dependency_overrides[get_session] = make_override(test_connection)

    try:
        yield
    finally:
        if previous_override is not None:
            app.dependency_overrides[get_session] = previous_override
        else:
            app.dependency_overrides.pop(get_session, None)


client = TestClient(app)


@pytest.fixture
def test_connection(test_dict):
    connection = test_engine.connect()
    transaction = connection.begin()

    try:
        yield connection

    finally:
        transaction.rollback()
        connection1 = test_engine.connect()
        find = select(Tank).where(Tank.id == test_dict['tank_id'])
        result = connection1.execute(find)
        assert result.first() is None
        connection.close()
        connection1.close()




@pytest.fixture
def test_session(test_connection):
    session = TestingSessionLocal(
                bind=test_connection,
                join_transaction_mode='create_savepoint')

    try:
        yield session

    finally:
        session.close()


@pytest.fixture
def test_dict():
    data = {
        'tank_id': None
    }
    yield data




def test_refuel_history_id(override_session_dependency):
    response = client.get('/tank/1234567890/refuel-history')

    assert response.status_code == 404

def test_refuel_history_any(test_session, override_session_dependency, test_dict):
    
    tank = Tank(
        name='dxfcgvhbnjkm',
        measurement_date='2026-09-13',
        level_m=543.6543,
        fuel_type='dfghjk',
        fuel_volume=345678.98
        )
    
    test_session.add(tank)
    test_session.commit()
    test_dict['tank_id'] = tank.id
    response = client.get(f'/tank/{tank.id}/refuel-history')

    assert response.status_code == 200
    assert response.json() == []


def test_refuel_history(test_session, override_session_dependency, test_connection, test_dict):
    tank = Tank(
        name='dxfcgvhbnjkm',
        measurement_date='2026-09-13',
        level_m=543.6543,
        fuel_type='dfghjk',
        fuel_volume=345678.98
        )

    

    test_session.add(tank)
    test_session.commit()
    refuel = RefuelHistory(
            tank_id=tank.id,
            volume=100.78
        )

    refuel1 = RefuelHistory(
            tank_id=tank.id,
            volume=200.5
        )
    
    test_session.add(refuel)
    test_session.add(refuel1)
    test_session.commit()
    test_dict['tank_id'] = tank.id

    response = client.get(f'/tank/{tank.id}/refuel-history')
    print(response.json())
    assert response.status_code == 200
    assert len(response.json()) == 2
    for item in response.json():
        assert 'volume' in item
        assert 'id' in item
        assert 'tank_id' in item
        assert 'created_at' in item
        assert isinstance(item['volume'], (int, float))
        assert isinstance(item['id'], int)
        assert isinstance(item['tank_id'], int)
        assert isinstance(item['created_at'], str)
        datetime.fromisoformat(item['created_at'])
    assert response.json()[0]['tank_id'] == tank.id
    assert response.json()[0]['volume'] == refuel1.volume
    assert response.json()[1]['volume'] == refuel.volume


def test_refuel_match(test_session, override_session_dependency, test_connection, test_dict):
    tank = Tank(
        name='dxfcgvhbnjkm',
        measurement_date='2026-09-13',
        level_m=543.6543,
        fuel_type='dfghjk',
        fuel_volume=345678.98
        )

    tank1 = Tank(
        name='sdfghjik',
        measurement_date='2026-10-12',
        level_m=456.12,
        fuel_type='yrur',
        fuel_volume=23456.93
    )
    

    test_session.add(tank)
    test_session.add(tank1)
    test_session.commit()
    refuel = RefuelHistory(
            tank_id=tank.id,
            volume=100.78
        )

    refuel1 = RefuelHistory(
            tank_id=tank.id,
            volume=200.5
        )

    refuel2 = RefuelHistory(
        tank_id=tank1.id,
        volume=100.9
    )
    
    test_session.add(refuel)
    test_session.add(refuel1)
    test_session.add(refuel2)
    test_session.commit()
    test_dict['tank_id'] = tank.id

    response = client.get(f'/tank/{tank.id}/refuel-history')
    

    
    assert response.status_code == 200
    assert len(response.json()) == 2
    for item in response.json():
        assert item['tank_id'] == tank.id


