import requests

params = "sam@example.com/5551234567"
API_URL = "http://localhost:8000/user/{params}"  # use your computer's LAN IP if running from another device

user = {
    "user_id": 2,                      # max 2 digits
    "full_name": "Sam Lee",             # 1-50 chars
    "tru_email": "sam@example.com",     # 1-254 chars
    "password": "secret1234",           # 8-15 chars
    "phone_number": "5551234567",       # 10-11 chars, sent as a string
    "role": "admin",                    # 1-10 chars
}

try:
    res = requests.get(API_URL, timeout=10)
    data = res

    if res.ok:
        print("Created:", data)
    else:
        print("Rejected:", res.status_code, data.get("detail"))
except requests.exceptions.RequestException as err:
    print("", err)