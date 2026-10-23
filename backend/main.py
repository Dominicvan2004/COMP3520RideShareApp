from fastapi import FastAPI
from sqlmodel import create_engine, SQLModel
from database.schemas import *
from database.queries import db_connection
import uvicorn

dbengine = create_engine("sqlite:///database/database.db")
SQLModel.metadata.create_all(dbengine)
con = db_connection(engine=dbengine)

app = FastAPI()

@app.post("/signup")
def add_user(user: User) -> None:
    con.add_user(table=user)

@app.get("/user/{user_id}")
def get_user(user_id: int) -> User:
    res = con.get_user(user_id=user_id)
    print(res)
    return res



