from sqlmodel import SQLModel, Field

class User(SQLModel, table=True):
    __tablename__ = "users"
    user_id: int = Field(primary_key=True, max_digits=2) #max digits 2 as this is simply a proof of concept
    full_name: str = Field(min_length=1, max_length=50)
    tru_email: str = Field(unique=True, min_length=1, max_length=254)
    password: str = Field(min_length=8, max_length=15,)
    phone_number: str = Field(min_length=10, max_length=11)
    role: str = Field(min_length=1, max_length=10)

class Vehicles(SQLModel, table=True):
    __tablename__ = "vehicles"
    vehicle_id: int = Field(primary_key=True, max_digits=2)
    driver_id: int = Field(foreign_key="users.user_id")
    make: str = Field(min_length=1, max_length=50)
    model: str = Field(min_length=1, max_length=50)
    year: int = Field(max_digits=4)
    license_plate: str = Field(min_length=2, max_length=10)
    seats_capacity: int = Field(max_digits=2)

class Rides(SQLModel, table=True):
    __tablename__ = "rides"
    ride_id: int = Field(primary_key=True)
    driver_id: int = Field(foreign_key="users.user_id")
    vehicle_id: int = Field(foreign_key="vehicles.vehicle_id")
    origin: str = Field(min_length=1, max_length=100)
    destination: str = Field(min_length=1, max_length=100)
    departure_time: str = Field(min_length=1, max_length=30)
    available_seats: int
    price_per_seat: float

class Bookings(SQLModel, table=True):
    __tablename__ = "bookings"
    booking_id: int = Field(primary_key=True)
    ride_id: int = Field(foreign_key="rides.ride_id")
    passenger_id: int = Field(foreign_key="users.user_id")
    seats_booked: int
    booking_status: str = Field(min_length=1, max_length=20)

class Payments(SQLModel, table=True):
    __tablename__ = "payments"
    payment_id: int = Field(primary_key=True)
    booking_id: int = Field(foreign_key="bookings.booking_id")
    amount: float
    payment_status: str = Field(min_length=1, max_length=20)
    payment_method: str = Field(min_length=1, max_length=30)

class Messages(SQLModel, table=True):
    __tablename__ = "messages"
    message_id: int = Field(primary_key=True)
    sender_id: int = Field(foreign_key="users.user_id")
    receiver_id: int = Field(foreign_key="users.user_id")
    ride_id: int = Field(foreign_key="rides.ride_id")
    message_text: str = Field(min_length=1, max_length=20)

class Ratings(SQLModel, table=True):
    __tablename__ = "ratings"
    rating_id: int = Field(primary_key=True)
    ride_id: int = Field(foreign_key="rides.ride_id")
    reviewer_id: int = Field(foreign_key="users.user_id")
    reviewee_id: int = Field(foreign_key="users.user_id")
    rating_score: int
    comment: str = Field(min_length=0, max_length=1000)
