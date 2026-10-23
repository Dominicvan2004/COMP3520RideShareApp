from sqlmodel import create_engine, SQLModel, Session
from database.schemas import *

db_engine = create_engine("sqlite:///database.db")

SQLModel.metadata.create_all(db_engine)

class db_connect():
  def __init__(self):
    db_connect.engine = create_engine("sqlite:///database/database.db")

  def add_user(self, user: User):
    #used to add a user to the database 
    with Session(db_connect.engine) as session:
      session.add(user)
      session.commit()
