from requests import get

API_URL = "http://127.0.0.1:8000/login"

get(
    url=API_URL,
    params={
        "tru_email": "sam@example.com",
        "passowrd":"secret1234"
    }
)