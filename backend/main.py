import uvicorn
import database.queries
from fastapi import FastAPI
from sqlmodel import create_engine

from database.schemas import *
from database.queries import *

app = FastAPI()

@app.post("/signup/")
def add_user(user: User):
  con = db_connect()
  print(user.__class__)
  con.add_user(user)



