from sqlmodel import select, SQLModel, Session, func
from sqlalchemy import Engine
from database.schemas import *



class db_connection():
    def __init__(self, engine: Engine):
        self.engine = engine

    def add(self, table: SQLModel):

        with Session(self.engine) as session:
            session.add(table)
            session.commit()
            session.refresh(table)  # loads the id SQLite assigned
            return table

    def login(self, email:str, password:str )->User:

        with Session(self.engine) as session:
            statement = select(User).where(User.tru_email == email, User.password == password)
            res = session.exec(statement)

            return(res.one())
        
    def get_rides(self) -> list[Rides]:
        with Session(self.engine) as session:
            statement = select(Rides)
            res = session.exec(statement)
            return res.all()

    def get_ride_listings(self) -> list[dict]:
        # Every ride with what the Explore cards show: the driver (no password or picture
        # bytes), their vehicle, their average rating and how many seats are still free.
        with Session(self.engine) as session:
            rides = session.exec(select(Rides).order_by(Rides.departure_time)).all()
            listings = []
            for ride in rides:
                driver = session.get(User, ride.driver_id)
                vehicle = session.get(Vehicles, ride.vehicle_id)
                booked = session.exec(
                    select(func.coalesce(func.sum(Bookings.seats_booked), 0)).where(
                        Bookings.ride_id == ride.ride_id,
                        func.lower(Bookings.booking_status) != "cancelled",
                    )
                ).one()
                rating = session.exec(
                    select(func.avg(Ratings.rating_score)).where(Ratings.reviewee_id == ride.driver_id)
                ).one()
                listing = ride.model_dump()
                listing["seats_left"] = max(ride.available_seats - booked, 0)
                listing["driver"] = {
                    "user_id": ride.driver_id,
                    "full_name": driver.full_name if driver else "Unknown driver",
                    "has_pfp": bool(driver and driver.pfp),
                    "rating": round(rating, 1) if rating is not None else None,
                }
                listing["vehicle"] = (
                    {"make": vehicle.make, "model": vehicle.model, "year": vehicle.year, "seats_capacity": vehicle.seats_capacity}
                    if vehicle else None
                )
                listings.append(listing)
            return listings

    # ---- Profile page ----

    def get_user(self, user_id: int) -> User | None:
        with Session(self.engine) as session:
            return session.get(User, user_id)

    def get_vehicle(self, driver_id: int) -> Vehicles | None:
        with Session(self.engine) as session:
            statement = select(Vehicles).where(Vehicles.driver_id == driver_id)
            return session.exec(statement).first()

    def get_stats(self, user_id: int) -> dict:
        with Session(self.engine) as session:
            rides_taken = session.exec(
                select(func.count()).select_from(Bookings).where(
                    Bookings.passenger_id == user_id,
                    func.lower(Bookings.booking_status) != "cancelled",
                )
            ).one()
            rides_shared = session.exec(
                select(func.count()).select_from(Rides).where(Rides.driver_id == user_id)
            ).one()
            rating = session.exec(
                select(func.avg(Ratings.rating_score)).where(Ratings.reviewee_id == user_id)
            ).one()
        return {
            "rides_taken": rides_taken,
            "rides_shared": rides_shared,
            "rating": round(rating, 1) if rating is not None else None,
        }

    def update_profile(self, user_id: int, update: ProfileUpdate) -> User | None:
        # Updates email, phone and role, and adds or updates the user's one vehicle.
        with Session(self.engine) as session:
            user = session.get(User, user_id)
            if user is None:
                return None
            user.tru_email = update.tru_email
            user.phone_number = update.phone_number
            user.role = update.role
            session.add(user)

            if update.vehicle is not None:
                vehicle = session.exec(select(Vehicles).where(Vehicles.driver_id == user_id)).first()
                if vehicle is None:
                    vehicle = Vehicles(driver_id=user_id, **update.vehicle.model_dump())
                else:
                    for key, value in update.vehicle.model_dump().items():
                        setattr(vehicle, key, value)
                session.add(vehicle)

            session.commit()
            session.refresh(user)
            return user

    def get_pfp(self, user_id: int) -> bytes | None:
        user = self.get_user(user_id)
        return user.pfp if user else None

    def set_pfp(self, user_id: int, data: bytes | None) -> bool:
        # data=None removes the picture. Returns False if the user doesn't exist.
        with Session(self.engine) as session:
            user = session.get(User, user_id)
            if user is None:
                return False
            user.pfp = data
            session.add(user)
            session.commit()
            return True
