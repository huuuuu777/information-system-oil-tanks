from fastapi.testclient import TestClient
from app.main import app

import os
import pytest
from dotenv import load_dotenv
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker


from app.database import Base, get_session
from app.models.tank import Tank


load_dotenv()

TEST_DATABASE_URL = os.getenv('TEST_DATABASE_URL')
test_engine = create_engine(TEST_DATABASE_URL)

TestingSessionLocal = sessionmaker(
    bind=test_engine,
    autoflush=False,
    autocommit=False,
)

Base.metadata.create_all(bind=test_engine)

client = TestClient(app)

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
def test_dict():
    data = {
        'tank_id': None
    }
    yield data

def test_create_tank():
    response = client.post('/create_tank', 
        json={
            'name': 'Tank A',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': 'Diesel',
            'fuel_volume': 150.0,
            'capacity_m3': 100.0
        }
    )

    print(response.json())
    assert response.status_code == 422
    assert 'Ошибка значений' in response.json()['detail'][0]['msg'] 

def test_name_before_create():
    response = client.post(
        '/create_tank',
        json={
            'name': '          ',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': 'Diesel',
            'fuel_volume': 50.0,
            'capacity_m3': 100.0
        }
    )

    assert response.status_code == 422
    assert 'Ошибка в поле name' in response.json()['detail'][0]['msg']

def test_create_tank_zero_values(override_session_dependency, test_dict):
    response = client.post(
        '/create_tank',
        json={
        'name': 'Tank-B',
        'measurement_date': '2026-10-22',
        'level_m': 0.0,
        'fuel_type': 'Diesel',
        'fuel_volume': 0.0,
        'capacity_m3': 0.0
        }
    )


    assert response.status_code == 200
    test_dict['tank_id'] = response.json()['id']

def test_level_m_negative():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-C',
            'measurement_date': '2026-10-22',
            'level_m': -1.0,
            'fuel_type': 'Diesel',
            'fuel_volume': 50.0,
            'capacity_m3': 100.0
        }
    )

    assert response.status_code == 422

def test_fuel_volume_negative():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-D',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': 'Diesel',
            'fuel_volume': -50.0,
            'capacity_m3': 100.0
        }
    )

    assert response.status_code == 422
    
def test_fuel_type():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-F',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': '        ',
            'fuel_volume': 50.0,
            'capacity_m3': 100.0
        }
    )    

    assert response.status_code == 422
    assert 'Ошибка в поле fuel_type' in response.json()['detail'][0]['msg']

def test_name_length():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-Gaaaaaaaaaaagggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggaaaasdfgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': 'Diesel',
            'fuel_volume': 50.0,
            'capacity_m3': 100.0
        }
    )

    assert response.status_code == 422

def test_name_zero_length():
    response = client.post(
        '/create_tank',
        json={
            'name': '',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': 'Diesel',
            'fuel_volume': 50.0,
            'capacity_m3': 100.0
        }
    )
    print(response.json())
    assert response.status_code == 422
    assert 'String should have at least 1 character' in response.json()['detail'][0]['msg']

def test_fuel_type_length():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-H',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': 'Diesellllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
            'fuel_volume': 50.0,
            'capacity_m3': 100.0
        }
    )
    print(response.json())
    assert response.status_code == 422
    assert 'String should have at most 50 characters' in response.json()['detail'][0]['msg']

def test_fuel_type_none_length():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-X',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': '',
            'fuel_volume': 50.0,
            'capacity_m3': 100.0
        }
    )

    assert response.status_code == 422
    assert 'String should have at least 1 character' in response.json()['detail'][0]['msg']

def test_capacity_none():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-D',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': 'Diesel',
            'fuel_volume': 50.0
        }
    )

    assert response.status_code == 200
    assert response.json()['capacity_m3'] is None

def test_capacity_null():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-D',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': 'Diesel',
            'fuel_volume': 50.0,
            'capacity_m3': None
        }
    )

    assert response.status_code == 200
    assert response.json()['capacity_m3'] is None

def test_capacity_invalid_type():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-D',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': 'Diesel',
            'fuel_volume': 50.0,
            'capacity_m3': 'sdfghj'
        }
    )

    print(response.json())
    assert response.status_code == 422
    assert 'capacity_m3' in response.json()['detail'][0]['loc']

def test_capacity_m3_is_negative():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-D',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': 'Diesel',
            'fuel_volume': 0.0,
            'capacity_m3': -1.0
        }
    )

    print(response.json())
    assert response.status_code == 422
    assert 'capacity_m3' in response.json()['detail'][0]['loc']
    assert 'greater_than_equal' in response.json()['detail'][0]['type']


def test_float_capacity_m3():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-D',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': 'Diesel',
            'fuel_volume': 0.0,
            'capacity_m3': '123.5'
        }
    )

    print(response.json())
    assert response.status_code == 200
    assert response.json()['capacity_m3'] == 123.5
    assert type(response.json()['capacity_m3']) == float

def test_fuel_type_deleted():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-D',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_volume': 0.0,
            'capacity_m3': 123.5
        }
    )
    print(response.json())
    assert response.status_code == 422
    assert 'fuel_type' in response.json()['detail'][0]['loc']
    print((response.json()['detail'][0]['type']))
    assert response.json()['detail'][0]['type'] == 'missing'

def test_fuel_type_none():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-D',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': None,
            'fuel_volume': 0.0,
            'capacity_m3': 123.5
        }
    )

    print(response.json())
    assert response.status_code == 422
    assert 'fuel_type' in response.json()['detail'][0]['loc']
    assert response.json()['detail'][0]['type'] == 'string_type'

def test_fuel_type_num():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-D',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': 123,
            'fuel_volume': 0.0,
            'capacity_m3': 123.5
       }
    )

    print(response.json())
    assert response.status_code == 422
    assert 'fuel_type' in response.json()['detail'][0]['loc']
    assert response.json()['detail'][0]['type'] == 'string_type'

def test_fuel_type_true():
    response = client.post(
        '/create_tank',
        json={
            'name': 'Tank-D',
            'measurement_date': '2026-10-22',
            'level_m': 5.0,
            'fuel_type': True,
            'fuel_volume': 0.0,
            'capacity_m3': 123.5            
        }
    )

    print(response.json())
    assert response.status_code == 422
    assert 'fuel_type' in response.json()['detail'][0]['loc']
    assert response.json()['detail'][0]['type'] == 'string_type'
