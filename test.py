import requests


try:
    response = requests.post(
        "http://127.0.0.1:8000/signup",
        json={
            "user_id": 22,
            "full_name": "Alice Smith",
            "tru_email": "alice@example.com",
            "password": "password123",
            "phone_number": "5551234567",
            "role": "admin",
        },
    )
    response.raise_for_status()  # raises an error on 4xx/5xx responses
    print("Saved:", response.json())
except requests.exceptions.HTTPError:
    print(f"Server responded with {response.status_code}: {response.text}")
except requests.exceptions.RequestException as error:
    print("Request failed:", error)