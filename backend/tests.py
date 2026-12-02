from database.queries  import db_connection
from sqlmodel import create_engine, SQLModel, Session
from database.schemas import *
import pytest

#mock data for the mock database....mock
user = User(
    user_id = 2,
    tru_email="email.tru.ca",
    full_name = "Test User",
    password = "12345678",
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

#create connection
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

def test_average_rating():
    #given a user it should return the correct average rating 
    assert test_con.average_rating(user) == 10.0

def test_get_rides():
    #should return a list of all rides in the database
    assert test_con.get_rides() == [ride]
