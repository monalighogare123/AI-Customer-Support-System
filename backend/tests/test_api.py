
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_home_endpoint():
    response = client.get("/")

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "Running"


def test_health_endpoint():
    response = client.get("/health")

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "healthy"


def test_tickets_require_authentication():
    response = client.get("/tickets/")

    assert response.status_code == 401


def test_dashboard_requires_authentication():
    response = client.get("/dashboard/stats")

    assert response.status_code == 401
