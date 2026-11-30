from sqlmodel import select, SQLModel, Session
from sqlalchemy import Engine
from database.schemas import *
from numpy import average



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

    def average_rating(self, user: User) -> float:

        with Session(self.engine) as session:
            statement = select(Ratings.rating_score).where(reviewee_id==user.user_id)
            res = session.exec(statement)

            return average(res.all())




        
    