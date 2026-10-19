-- 1. USERS TABLE
CREATE TABLE users (
    user_id INT PRIMARY KEY,
    full_name TEXT,
    tru_email TEXT,
    password TEXT,
    phone_number TEXT,
    role TEXT
);

-- 2. VEHICLES TABLE
CREATE TABLE vehicles (
    vehicle_id INT PRIMARY KEY,
    driver_id INT REFERENCES users(user_id),
    make TEXT,
    model TEXT,
    year INT,
    license_plate TEXT,
    seats_capacity INT
);

-- 3. RIDES TABLE
CREATE TABLE rides (
    ride_id INT PRIMARY KEY,
    driver_id INT REFERENCES users(user_id),
    vehicle_id INT REFERENCES vehicles(vehicle_id),
    origin TEXT,
    destination TEXT,
    departure_time TEXT,
    available_seats INT,
    price_per_seat DECIMAL
);

-- 4. BOOKINGS TABLE
CREATE TABLE bookings (
    booking_id INT PRIMARY KEY,
    ride_id INT REFERENCES rides(ride_id),
    passenger_id INT REFERENCES users(user_id),
    seats_booked INT,
    booking_status TEXT
);

-- 5. PAYMENTS TABLE
CREATE TABLE payments (
    payment_id INT PRIMARY KEY,
    booking_id INT REFERENCES bookings(booking_id),
    amount DECIMAL,
    payment_status TEXT,
    payment_method TEXT
);

-- 6. MESSAGES TABLE
CREATE TABLE messages (
    message_id INT PRIMARY KEY,
    sender_id INT REFERENCES users(user_id),
    receiver_id INT REFERENCES users(user_id),
    ride_id INT REFERENCES rides(ride_id),
    message_text TEXT
);

-- 7. RATINGS TABLE
CREATE TABLE ratings (
    rating_id INT PRIMARY KEY,
    ride_id INT REFERENCES rides(ride_id),
    reviewer_id INT REFERENCES users(user_id),
    reviewee_id INT REFERENCES users(user_id),
    rating_score INT,
    comment TEXT
);