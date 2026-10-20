from fastapi import FastAPI
from sqlmodel import create_engine
import uvicorn

app = FastAPI()

@app.get("/")
def get_user():




