from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.auth.security import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    require_roles,
)

from app import models
from app.database import get_db
from app.schemas import (
    UserCreate,
    UserResponse,
    UserLogin,
    TokenResponse
)


router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):
    # Check whether the email already exists
    existing_user = (
        db.query(models.User)
        .filter(models.User.email == user_data.email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered"
        )

    # Hash the password before storing it
    hashed_password = hash_password(user_data.password)

    # Create a new customer
    new_user = models.User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hashed_password,
        role="customer"
    )

    # Save the user in PostgreSQL
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user

@router.post("/login", response_model=TokenResponse)
def login_user(
    user_data: UserLogin,
    db: Session = Depends(get_db)
):
    # Find the user by email
    user = (
        db.query(models.User)
        .filter(models.User.email == user_data.email)
        .first()
    )

    # Check whether the user exists
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Verify the entered password
    if not verify_password(user_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Generate JWT access token
    access_token = create_access_token(
        data={"sub": str(user.id)}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }
    
@router.get("/me", response_model=UserResponse)
def get_my_profile(
    current_user: models.User = Depends(get_current_user)
):
    return current_user


@router.get("/agents", response_model=list[UserResponse])
def get_all_agents(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("admin"))
):
    # Fetch all users whose role is agent
    agents = (
        db.query(models.User)
        .filter(models.User.role == "agent")
        .all()
    )

    return agents


