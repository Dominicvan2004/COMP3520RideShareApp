from sqlmodel import create_engine, SQLModel, Session
from sqlalchemy import Engine
from database.schemas import *



class db_connection():
    def __init__(self, engine: Engine):
        self.engine = engine

    def add_user(self, table: SQLModel):
        with Session(self.engine) as session:
            session.add(table)
            session.commit()

        
    