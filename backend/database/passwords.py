import bcrypt

# bcrypt only reads the first 72 bytes, so longer passwords are rejected instead of silently cut
MAX_PASSWORD_BYTES = 72


def hash_password(password: str) -> str:
    # One-way salted bcrypt hash, the plain password is never stored
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    # True when the password matches the stored bcrypt hash
    data = password.encode("utf-8")
    if len(data) > MAX_PASSWORD_BYTES or not is_hashed(hashed):
        return False
    return bcrypt.checkpw(data, hashed.encode("utf-8"))


def is_hashed(value: str) -> bool:
    # bcrypt hashes look like $2b$12$ plus 53 characters
    return isinstance(value, str) and len(value) == 60 and value.startswith(("$2a$", "$2b$", "$2y$"))
