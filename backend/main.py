import base64
import binascii
from datetime import datetime

from fastapi import FastAPI, HTTPException, Response
from sqlalchemy.exc import IntegrityError
from sqlmodel import create_engine, SQLModel
from database.schemas import *
from database.queries import db_connection
import uvicorn

dbengine = create_engine("sqlite:///database/database.db")
SQLModel.metadata.create_all(dbengine)
con = db_connection(engine=dbengine)

app = FastAPI()

# Create account. Returns the new user (without password or picture) so the app can log them in.
@app.post("/add", status_code=201)
def add_user(entry: UserCreate):
    entry.full_name = entry.full_name.strip()
    entry.tru_email = entry.tru_email.strip()
    entry.role = entry.role.strip().lower()
    if not entry.full_name:
        raise HTTPException(status_code=422, detail="Enter your full name.")
    if entry.role not in ("passenger", "driver"):
        raise HTTPException(status_code=422, detail="Role must be passenger or driver.")
    if not entry.phone_number.isdigit():
        raise HTTPException(status_code=422, detail="Phone number must be 10 or 11 digits.")
    try:
        user = con.add(table=User(**entry.model_dump()))
    except IntegrityError:
        raise HTTPException(status_code=409, detail="An account with that email already exists.")
    return user.model_dump(exclude={"pfp", "password"})

# Post a ride. Only drivers with a vehicle can post; seats can't exceed the vehicle's capacity.
# Returns the created ride (with its ride_id).
@app.post("/post_ride", status_code=201)
def add_ride(entry: RideCreate):
    entry.origin = entry.origin.strip()
    entry.destination = entry.destination.strip()
    entry.departure_time = entry.departure_time.strip()
    if not entry.origin or not entry.destination:
        raise HTTPException(status_code=422, detail="Enter a pickup and a destination.")
    try:
        datetime.strptime(entry.departure_time, "%Y-%m-%d %H:%M")
    except ValueError:
        raise HTTPException(status_code=422, detail="Departure time must look like YYYY-MM-DD HH:MM.")
    driver = con.get_user(entry.driver_id)
    if driver is None:
        raise HTTPException(status_code=404, detail="User not found.")
    if (driver.role or "").lower() != "driver":
        raise HTTPException(status_code=403, detail="Only drivers can post rides.")
    vehicle = con.get_vehicle(entry.driver_id)
    if vehicle is None:
        raise HTTPException(status_code=422, detail="Add your vehicle on your profile before posting a ride.")
    if entry.available_seats > vehicle.seats_capacity:
        raise HTTPException(status_code=422, detail=f"Your vehicle only has {vehicle.seats_capacity} seats.")
    ride = con.add(table=Rides(vehicle_id=vehicle.vehicle_id, **entry.model_dump()))
    return ride

# pfp is left out: raw image bytes can't be sent as JSON (GET /users/{id}/pfp serves it).
@app.get("/login/{tru_email}/{password}", response_model_exclude={"pfp"})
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

# All rides for the Explore page, soonest first. Each ride keeps its table fields and adds
# seats_left (available_seats minus booked seats), driver {user_id, full_name, has_pfp, rating}
# and vehicle {make, model, year, seats_capacity}.
@app.get("/get_rides")
def get_rides() -> list[dict]:
    return con.get_ride_listings()


# ---- Bookings page ----

def departed(ride: Rides) -> bool:
    try:
        return datetime.strptime(ride.departure_time, "%Y-%m-%d %H:%M") < datetime.now()
    except ValueError:
        return False


# Book seats on a ride (Book button on Explore). Only passengers can book, like only
# drivers can post. Returns 201 + the booking, status "confirmed".
@app.post("/book_ride", status_code=201)
def book_ride(entry: BookingCreate):
    passenger = con.get_user(entry.passenger_id)
    if passenger is None:
        raise HTTPException(status_code=404, detail="User not found.")
    if (passenger.role or "").lower() != "passenger":
        raise HTTPException(status_code=403, detail="Only passengers can book rides.")
    ride = con.get_ride(entry.ride_id)
    if ride is None:
        raise HTTPException(status_code=404, detail="Ride not found.")
    if ride.driver_id == entry.passenger_id:
        raise HTTPException(status_code=403, detail="You can't book your own ride.")
    if departed(ride):
        raise HTTPException(status_code=422, detail="This ride has already left.")
    if con.get_active_booking(entry.ride_id, entry.passenger_id) is not None:
        raise HTTPException(status_code=409, detail="You've already booked this ride.")
    left = con.seats_left(ride)
    if entry.seats_booked > left:
        raise HTTPException(
            status_code=409,
            detail="This ride is full." if left == 0 else f"Only {left} seat{'' if left == 1 else 's'} left on this ride.",
        )
    booking = con.add(table=Bookings(booking_status="confirmed", **entry.model_dump()))
    return booking


# A passenger's bookings, soonest ride first. Each booking has its table fields plus
# ride (the same shape as one /get_rides item).
@app.get("/users/{user_id}/bookings")
def get_bookings(user_id: int) -> list[dict]:
    if con.get_user(user_id) is None:
        raise HTTPException(status_code=404, detail="User not found.")
    return con.get_passenger_bookings(user_id)


# A driver's posted rides, soonest first: each /get_rides item plus seats_booked and
# passengers [{booking_id, full_name, seats_booked}].
@app.get("/users/{user_id}/trips")
def get_trips(user_id: int) -> list[dict]:
    if con.get_user(user_id) is None:
        raise HTTPException(status_code=404, detail="User not found.")
    return con.get_driver_trips(user_id)


# Cancel a booking (sets booking_status to "cancelled", so its seats free up).
@app.post("/bookings/{booking_id}/cancel")
def cancel_booking(booking_id: int, body: BookingCancel):
    booking = con.get_booking(booking_id)
    if booking is None:
        raise HTTPException(status_code=404, detail="Booking not found.")
    if booking.passenger_id != body.passenger_id:
        raise HTTPException(status_code=403, detail="You can only cancel your own bookings.")
    if booking.booking_status.lower() == "cancelled":
        return booking
    ride = con.get_ride(booking.ride_id)
    if ride is not None and departed(ride):
        raise HTTPException(status_code=422, detail="This ride has already left.")
    return con.set_booking_status(booking_id, "cancelled")


# ---- Profile page ----

MAX_PFP_BYTES = 2_000_000


def profile_response(user: User) -> dict:
    user_data = user.model_dump(exclude={"pfp", "password"})
    user_data["has_pfp"] = user.pfp is not None
    return {
        "user": user_data,
        "vehicle": con.get_vehicle(user.user_id),
        "stats": con.get_stats(user.user_id),
    }


@app.get("/users/{user_id}/profile")
def get_profile(user_id: int):
    user = con.get_user(user_id)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found.")
    return profile_response(user)


@app.put("/users/{user_id}/profile")
def update_profile(user_id: int, update: ProfileUpdate):
    update.role = update.role.strip().lower()
    if update.role not in ("passenger", "driver"):
        raise HTTPException(status_code=422, detail="Role must be passenger or driver.")
    if update.role == "driver" and update.vehicle is None:
        raise HTTPException(status_code=422, detail="Drivers must add their vehicle.")
    try:
        user = con.update_profile(user_id, update)
    except IntegrityError:
        raise HTTPException(status_code=409, detail="That email is already used by another account.")
    if user is None:
        raise HTTPException(status_code=404, detail="User not found.")
    return profile_response(user)


@app.get("/users/{user_id}/pfp")
def get_pfp(user_id: int):
    data = con.get_pfp(user_id)
    if not data:
        raise HTTPException(status_code=404, detail="No profile picture.")
    if data.startswith(b"\x89PNG"):
        media_type = "image/png"
    elif data[8:12] == b"WEBP":
        media_type = "image/webp"
    else:
        media_type = "image/jpeg"
    return Response(content=data, media_type=media_type, headers={"Cache-Control": "no-store"})


@app.put("/users/{user_id}/pfp")
def set_pfp(user_id: int, body: ProfilePicture):
    try:
        # Accepts plain base64 or a data URL ("data:image/jpeg;base64,...").
        data = base64.b64decode(body.image.split(",", 1)[-1], validate=True)
    except (binascii.Error, ValueError):
        raise HTTPException(status_code=422, detail="Image must be base64-encoded.")
    if not data:
        raise HTTPException(status_code=422, detail="Image is empty.")
    if len(data) > MAX_PFP_BYTES:
        raise HTTPException(status_code=413, detail="Image is too large (2 MB max).")
    if not con.set_pfp(user_id, data):
        raise HTTPException(status_code=404, detail="User not found.")
    return {"has_pfp": True}


@app.delete("/users/{user_id}/pfp")
def delete_pfp(user_id: int):
    if not con.set_pfp(user_id, None):
        raise HTTPException(status_code=404, detail="User not found.")
    return {"has_pfp": False}
