from sqlmodel import select, SQLModel, Session, func
from sqlalchemy import Engine
from database.schemas import *
from database.passwords import hash_password, verify_password, is_hashed
from numpy import average



class db_connection():
    def __init__(self, engine: Engine):
        self.engine = engine

    def add(self, table: SQLModel):
        #auhtor: Dominic Van Nus
        """
        Adds entry to specified SQLite table

        Args:
            table (SQLModel): instance of an for the desired table 

        Returns:
            None
        """
        with Session(self.engine) as session:
            session.add(table)
            session.commit()
            session.refresh(table)
            return table

    def login(self, email:str, password:str )->User | None:
        #auhtor: Dominic Van Nus
        # Looks the user up by email then checks the password against its bcrypt hash, None if either is wrong
        with Session(self.engine) as session:
            statement = select(User).where(User.tru_email == email)
            user = session.exec(statement).first()

            if user is None or not verify_password(password, user.password):
                return None
            return user

    def hash_plaintext_passwords(self) -> int:
        # Hashes any password still stored in plain text from before hashing was added, returns how many
        with Session(self.engine) as session:
            users = [u for u in session.exec(select(User)).all() if not is_hashed(u.password)]
            for user in users:
                user.password = hash_password(user.password)
                session.add(user)
            session.commit()
            return len(users)

    def average_rating(self, user: User) -> float:
        #auhtor: Dominic Van Nus
        with Session(self.engine) as session:
            statement = select(Ratings.rating_score).where(Ratings.reviewee_id==user.user_id)
            res = session.exec(statement)

            return average(res.all())

        
    def get_rides(self) -> list[Rides]:
        #auhtor: Dominic Van Nus
        with Session(self.engine) as session:
            statement = select(Rides)
            res = session.exec(statement)
            return res.all()

    def get_ride_listings(self) -> list[dict]:
        # Every ride with what the Explore cards show (driver, vehicle, rating, seats left)
        with Session(self.engine) as session:
            rides = session.exec(select(Rides).order_by(Rides.departure_time)).all()
            return [self._ride_listing(session, ride) for ride in rides]

    def _seats_booked(self, session: Session, ride_id: int) -> int:
        # Seats taken on a ride by bookings that aren't cancelled
        return session.exec(
            select(func.coalesce(func.sum(Bookings.seats_booked), 0)).where(
                Bookings.ride_id == ride_id,
                func.lower(Bookings.booking_status) != "cancelled",
            )
        ).one()

    def _ride_listing(self, session: Session, ride: Rides) -> dict:
        driver = session.get(User, ride.driver_id)
        vehicle = session.get(Vehicles, ride.vehicle_id)
        booked = self._seats_booked(session, ride.ride_id)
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
        return listing

    # ---- Bookings page ----

    def get_ride(self, ride_id: int) -> Rides | None:
        with Session(self.engine) as session:
            return session.get(Rides, ride_id)

    def seats_left(self, ride: Rides) -> int:
        with Session(self.engine) as session:
            return max(ride.available_seats - self._seats_booked(session, ride.ride_id), 0)

    def get_active_booking(self, ride_id: int, passenger_id: int) -> Bookings | None:
        # The passenger's booking on this ride that isn't cancelled, if any
        with Session(self.engine) as session:
            return session.exec(
                select(Bookings).where(
                    Bookings.ride_id == ride_id,
                    Bookings.passenger_id == passenger_id,
                    func.lower(Bookings.booking_status) != "cancelled",
                )
            ).first()

    def get_booking(self, booking_id: int) -> Bookings | None:
        with Session(self.engine) as session:
            return session.get(Bookings, booking_id)

    def get_passenger_bookings(self, passenger_id: int) -> list[dict]:
        # A passenger's bookings with their rides, soonest first
        with Session(self.engine) as session:
            rows = session.exec(
                select(Bookings, Rides)
                .join(Rides, Rides.ride_id == Bookings.ride_id)
                .where(Bookings.passenger_id == passenger_id)
                .order_by(Rides.departure_time, Bookings.booking_id)
            ).all()
            return [{**booking.model_dump(), "ride": self._ride_listing(session, ride)} for booking, ride in rows]

    def get_driver_trips(self, driver_id: int) -> list[dict]:
        # A driver's rides, soonest first, with seats_booked and non-cancelled passengers
        with Session(self.engine) as session:
            rides = session.exec(
                select(Rides).where(Rides.driver_id == driver_id).order_by(Rides.departure_time)
            ).all()
            trips = []
            for ride in rides:
                trip = self._ride_listing(session, ride)
                rows = session.exec(
                    select(Bookings, User)
                    .join(User, User.user_id == Bookings.passenger_id)
                    .where(Bookings.ride_id == ride.ride_id, func.lower(Bookings.booking_status) != "cancelled")
                    .order_by(Bookings.booking_id)
                ).all()
                trip["passengers"] = [
                    {"booking_id": b.booking_id, "full_name": u.full_name, "seats_booked": b.seats_booked}
                    for b, u in rows
                ]
                trip["seats_booked"] = sum(p["seats_booked"] for p in trip["passengers"])
                trips.append(trip)
            return trips

    def set_booking_status(self, booking_id: int, status: str) -> Bookings | None:
        with Session(self.engine) as session:
            booking = session.get(Bookings, booking_id)
            if booking is None:
                return None
            booking.booking_status = status
            session.add(booking)
            session.commit()
            session.refresh(booking)
            return booking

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
        # Updates email, phone and role, and adds or updates the user's one vehicle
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
        # data=None removes the picture, returns False if the user doesn't exist
        with Session(self.engine) as session:
            user = session.get(User, user_id)
            if user is None:
                return False
            user.pfp = data
            session.add(user)
            session.commit()
            return True
