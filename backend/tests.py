from database.queries  import db_connection
from sqlmodel import create_engine, SQLModel, Session
from database.schemas import *
from database.passwords import hash_password, verify_password, is_hashed
import pytest

#mock data for the mock database....mock
user = User(
    user_id = 2,
    tru_email="email.tru.ca",
    full_name = "Test User",
    password = hash_password("12345678"),
    phone_number = "5555555555",
    role = "admin"
)
vehicle = Vehicles(
    vehicle_id = 1,
    driver_id = user.user_id,
    make = "toyota",
    model = "camry",
    year = 2022,
    license_plate = "luvyou",
    seats_capacity = 8
)
ride = Rides(
    ride_id = 1,
    driver_id = user.user_id,
    vehicle_id = vehicle.vehicle_id,
    origin = "vancouver",
    destination = "kelowna",
    departure_time = "12:00",
    available_seats = 8,
    price_per_seat = 10.0
)
booking = Bookings(
    booking_id = 1,
    ride_id = ride.ride_id,
    passenger_id = user.user_id,
    seats_booked = 0,
    booking_status = "full"
)
payment = Payments(
    payment_id = 1,
    booking_id = booking.booking_id,
    amount = 10.0,
    payment_status = "paid",
    payment_method = "mastercard"
)
rating = Ratings(
    rating_id = 1,
    ride_id = ride.ride_id,
    reviewer_id = user.user_id,
    reviewee_id = user.user_id,
    rating_score = 10,
    comment = "very nice :)"
)

#create connection to our moc database
dbengine = create_engine("sqlite://")
SQLModel.metadata.create_all(dbengine)
test_con = db_connection(engine=dbengine)

#write some moc data to our testing database
with Session(dbengine) as session:
    inst_list = [user,vehicle,ride,booking,payment,rating]
    session.add_all(inst_list)
    session.commit()
    for model in inst_list:
        session.refresh(model)

def test_login():
    #given the correct credentials the login method should return the correct user object
    assert test_con.login(email="email.tru.ca",password="12345678") == user

def test_login_wrong_password():
    #a wrong password or unknown email should return None instead of raising
    assert test_con.login(email="email.tru.ca",password="wrongpass1") is None
    assert test_con.login(email="nobody.tru.ca",password="12345678") is None

def test_password_is_hashed():
    #the stored password should be a bcrypt hash that verifies, never the plain text
    assert user.password != "12345678" and is_hashed(user.password)
    assert verify_password("12345678", user.password)
    assert not verify_password("12345679", user.password)

def test_hash_plaintext_passwords():
    #old plain text rows should be hashed once and then log in with the same password
    legacy = User(user_id=3, tru_email="legacy.tru.ca", full_name="Legacy User", password="oldpass12", phone_number="5555555555", role="passenger")
    with Session(dbengine) as session:
        session.add(legacy)
        session.commit()
    assert test_con.hash_plaintext_passwords() == 1
    assert test_con.hash_plaintext_passwords() == 0
    assert is_hashed(test_con.get_user(3).password)
    assert test_con.login(email="legacy.tru.ca",password="oldpass12").user_id == 3

def test_average_rating():
    #given a user it should return the correct average rating 
    assert test_con.average_rating(user) == 10.0

def test_get_rides():
    #should return a list of all rides in the database
    assert test_con.get_rides() == [ride]
