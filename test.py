import requests

API_URL = "http://localhost:8000/users/"  # use your computer's LAN IP if running from another device

user = {
    "user_id": 2,                      # max 2 digits
    "full_name": "Sam Lee",             # 1-50 chars
    "tru_email": "sam@example.com",     # 1-254 chars
    "password": "secret1234",           # 8-15 chars
    "phone_number": "5551234567",       # 10-11 chars, sent as a string
    "role": "admin",                    # 1-10 chars
}

try:
    res = requests.post(API_URL, json=user, timeout=10)
    data = res.json()

    if res.ok:
        print("Created:", data)
    else:
        print("Rejected:", res.status_code, data.get("detail"))
except requests.exceptions.RequestException as err:
    print("", err)