import requests


API_URL = "http://127.0.0.1:8000/signup"  # use your computer's LAN IP if running from another device

user = {
    "user_id": 2,                      # max 2 digits
    "full_name": "Sam Lee",             # 1-50 chars
    "tru_email": "sam@example.com",     # 1-254 chars
    "password": "secret1234",           # 8-15 chars
    "phone_number": "5551234567",       # 10-11 chars, sent as a string
    "role": "admin"                  # 1-10 chars
}

res = requests.post(
    url=API_URL,
    json=user
)

print(res.status_code)