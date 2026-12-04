
import pytest
from pydantic import ValidationError

from app.schemas import TicketCreate, TicketUpdate


def test_valid_ticket_creation():
    ticket = TicketCreate(
        title="Payment issue with order",
        description="My payment failed during checkout.",
        category="Billing"
    )

    assert ticket.category == "Billing"


def test_default_category():
    ticket = TicketCreate(
        title="Account login problem",
        description="I cannot log in to my account."
    )

    assert ticket.category == "Other"


def test_invalid_category():
    with pytest.raises(ValidationError):
        TicketCreate(
            title="Payment issue with order",
            description="My payment failed during checkout.",
            category="Shopping"
        )


def test_customer_cannot_set_priority():
    with pytest.raises(ValidationError):
        TicketCreate(
            title="Payment issue with order",
            description="My payment failed during checkout.",
            category="Billing",
            priority="Critical"
        )


def test_valid_ticket_update():
    ticket = TicketUpdate(
        status="Resolved",
        priority="High"
    )

    assert ticket.status == "Resolved"
    assert ticket.priority == "High"


def test_invalid_ticket_priority():
    with pytest.raises(ValidationError):
        TicketUpdate(priority="Urgent")


def test_invalid_ticket_status():
    with pytest.raises(ValidationError):
        TicketUpdate(status="Completed")
