from fastapi import FastAPI
from sqlmodel import create_engine, SQLModel
from database.schemas import *
from database.queries import db_connection
import uvicorn

dbengine = create_engine("sqlite:///database/database.db")
SQLModel.metadata.create_all(dbengine)
con = db_connection(engine=dbengine)

app = FastAPI()

@app.post("/add")
def add_user(entry: User) -> None:
    con.add(table=entry)

@app.post("/post_ride")
def add_ride(entry: Rides):
    con.add(table=entry)

@app.get("/login/{tru_email}/{password}")
def get_user(tru_email: str, password: str) -> User:
    try: 
        res = con.login(
            email=tru_email,
            password=password
        )
    except:
        pass

    print(res)
    return res

@app.get("/get_rides")
def get_rides() -> list[Rides]:
    return con.get_rides()





