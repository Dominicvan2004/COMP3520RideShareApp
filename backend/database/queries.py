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

    def login(self, email:str, password:str )->User:

        with Session(self.engine) as session:
            statement = select(User).where(User.tru_email == email, User.password == password)
            res = session.exec(statement)

            return(res.one())
        
    def get_rides(self) -> list[Rides]:
        with Session(self.engine) as session:
            statement = select(Rides)
            res = session.exec(statement)
            return res.all()




        
    