
from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
)
from sqlalchemy.orm import relationship

from app.database import Base


def current_time():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="customer")

    created_at = Column(DateTime(timezone=True), default=current_time)

    created_tickets = relationship(
        "Ticket",
        foreign_keys="Ticket.customer_id",
        back_populates="customer",
    )

    assigned_tickets = relationship(
        "Ticket",
        foreign_keys="Ticket.assigned_agent_id",
        back_populates="assigned_agent",
    )


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)

    category = Column(String(50), default="Other", nullable=False)
    priority = Column(String(20), default="Medium", nullable=False)
    status = Column(String(20), default="Open", nullable=False)

    customer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    assigned_agent_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
    )

    created_at = Column(DateTime(timezone=True), default=current_time)
    updated_at = Column(
        DateTime(timezone=True),
        default=current_time,
        onupdate=current_time,
    )

    customer = relationship(
        "User",
        foreign_keys=[customer_id],
        back_populates="created_tickets",
    )

    assigned_agent = relationship(
        "User",
        foreign_keys=[assigned_agent_id],
        back_populates="assigned_tickets",
    )

    replies = relationship(
        "TicketReply",
        back_populates="ticket",
        cascade="all, delete-orphan",
    )

    history = relationship(
        "TicketHistory",
        back_populates="ticket",
        cascade="all, delete-orphan",
    )


class TicketReply(Base):
    __tablename__ = "ticket_replies"

    id = Column(Integer, primary_key=True, index=True)

    ticket_id = Column(
        Integer,
        ForeignKey("tickets.id"),
        nullable=False,
    )

    author_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
    )

    message = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=current_time)

    ticket = relationship("Ticket", back_populates="replies")
    author = relationship("User")


class TicketHistory(Base):
    __tablename__ = "ticket_history"

    id = Column(Integer, primary_key=True, index=True)

    ticket_id = Column(
        Integer,
        ForeignKey("tickets.id"),
        nullable=False,
    )

    changed_by_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
    )

    action = Column(String(100), nullable=False)
    old_value = Column(String(100), nullable=True)
    new_value = Column(String(100), nullable=True)

    created_at = Column(DateTime(timezone=True), default=current_time)

    ticket = relationship("Ticket", back_populates="history")
    changed_by = relationship("User")
