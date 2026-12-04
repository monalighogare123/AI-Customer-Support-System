from getpass import getpass

from app.database import SessionLocal
from app import models
from app.auth.security import hash_password


db = SessionLocal()

try:
    agent = (
        db.query(models.User)
        .filter(
            models.User.email == "support.agent@example.com",
            models.User.role == "agent"
        )
        .first()
    )

    if not agent:
        print("Agent account not found.")
    else:
        new_password = getpass("Enter new agent password: ")
        confirm_password = getpass("Confirm new password: ")

        if new_password != confirm_password:
            print("Passwords do not match.")
        elif len(new_password) < 8:
            print("Password must contain at least 8 characters.")
        else:
            agent.password_hash = hash_password(new_password)
            db.commit()
            print("Agent password reset successfully!")

finally:
    db.close()