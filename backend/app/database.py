from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os

# Use environment variable or default to local Postgres
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://navin:TomCruise@localhost:5432/gamified_db")

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
