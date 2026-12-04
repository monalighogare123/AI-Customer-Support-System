
from getpass import getpass

from app.database import SessionLocal
from app import models
from app.auth.security import hash_password


db = SessionLocal()

try:
    admin_email = input("Enter admin email: ").strip()

    admin = (
        db.query(models.User)
        .filter(
            models.User.email == admin_email,
            models.User.role == "admin"
        )
        .first()
    )

    if admin is None:
        print("Admin account not found.")
    else:
        new_password = getpass("Enter new admin password: ")
        confirm_password = getpass("Confirm new password: ")

        if not new_password:
            print("Password cannot be empty.")
        elif new_password != confirm_password:
            print("Passwords do not match.")
        else:
            admin.password_hash = hash_password(new_password)

            db.commit()

            print("Admin password reset successfully!")

finally:
    db.close()
