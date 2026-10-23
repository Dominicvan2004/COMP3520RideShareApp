from fastapi import FastAPI
from sqlmodel import create_engine, SQLModel
from database.schemas import *
from database.queries import db_connection
import uvicorn

dbengine = create_engine("sqlite:///database/database.db")
SQLModel.metadata.create_all(dbengine)

app = FastAPI()

@app.post("/users")
def add_user(user: User):
    con = db_connection(engine=dbengine)
    con.add_user(table=user)



