import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv()
DATABASE_URL = os.getenv('DATABASE_URL')


engine = create_engine(DATABASE_URL)


class Base(DeclarativeBase):
    pass

SessionLocal = sessionmaker(bind=engine)

def get_session():
    session = SessionLocal()

    try:
        yield session
    finally:
        session.close()