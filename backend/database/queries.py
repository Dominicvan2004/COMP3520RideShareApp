from sqlmodel import select, SQLModel, Session
from sqlalchemy import Engine
from database.schemas import *



class db_connection():
    def __init__(self, engine: Engine):
        self.engine = engine

    def add(self, table: SQLModel):
        with Session(self.engine) as session:
            session.add(table)
            session.commit()

    def get_user(self, user_id:int)->User:
        with Session(self.engine) as session:
            statement = select(User).where(User.user_id == user_id)
            res = session.exec(statement)

            return(res.one())

        
    