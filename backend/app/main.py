
from fastapi import FastAPI
from sqlalchemy import text
import logging

from fastapi import Request
from fastapi.responses import JSONResponse

from app.database import Base, engine
from app import models
from app.routers import tickets, auth, dashboard, ai
from fastapi.middleware.cors import CORSMiddleware

logging.basicConfig(level=logging.INFO)

logger = logging.getLogger(__name__)
# Create database tables if they do not exist
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Customer Support System",
    description="Backend API for managing customer support tickets",
    version="1.0.0",
)





app.include_router(tickets.router)

app.include_router(auth.router)

app.include_router(dashboard.router)

app.include_router(ai.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "hhttps://ai-customer-support-system-mu.vercel.app/",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.exception_handler(Exception)
async def global_exception_handler(
    request: Request,
    exc: Exception
):
    logger.exception(
        "Unexpected error occurred while processing %s",
        request.url.path
    )

    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error. Please try again later."
        }
    )


@app.get("/")
def home():
    return {
        "message": "Welcome to AI Customer Support System",
        "status": "Running",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "AI Customer Support System",
    }


@app.get("/db-check")
def database_check():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    return {
        "status": "connected",
        "database": "ai_customer_support",
    }
