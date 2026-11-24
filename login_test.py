from requests import get

API_URL = "http://127.0.0.1:8000/login"

RES = get(
    url=API_URL,
    params={
        "tru_email": "sam@example.com",
        "password":"secret1234"
    }
)

print(RES.status_code)