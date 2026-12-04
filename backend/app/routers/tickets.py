
import math
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app import models
from app.database import get_db
from app.schemas import (
    TicketCreate,
    TicketResponse,
    TicketUpdate,
    TicketAssign,
)

from app.schemas import (
    TicketCreate,
    TicketResponse,
    TicketListResponse,
    TicketUpdate,
    TicketAssign,
    TicketReplyCreate,
    TicketReplyResponse,
    TicketHistoryResponse,
)

from app.auth.security import get_current_user

router = APIRouter(
    prefix="/tickets",
    tags=["Tickets"],
)

def get_ticket_for_user(
    ticket_id: int,
    db: Session,
    current_user: models.User
):
    ticket = (
        db.query(models.Ticket)
        .filter(models.Ticket.id == ticket_id)
        .first()
    )

    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    if current_user.role == "admin":
        return ticket

    elif current_user.role == "customer":
        if ticket.customer_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot access this ticket"
            )

    elif current_user.role == "agent":
        if ticket.assigned_agent_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot access this ticket"
            )

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access tickets"
        )

    return ticket


@router.post(
    "/",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED
)
def create_ticket(
    ticket_data: TicketCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    if current_user.role != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only customers can create tickets"
        )

    new_ticket = models.Ticket(
    title=ticket_data.title,
    description=ticket_data.description,
    category=ticket_data.category,
    customer_id=current_user.id
)

    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    return new_ticket




@router.get("/", response_model=TicketListResponse)
def get_tickets(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),

    search: str | None = Query(
        default=None,
        min_length=1,
        max_length=200
    ),

    ticket_status: Literal[
        "Open",
        "In Progress",
        "Resolved",
        "Closed"
    ] | None = Query(default=None, alias="status"),

    priority: Literal[
        "Low",
        "Medium",
        "High",
        "Critical"
    ] | None = Query(default=None),

    category: str | None = Query(
        default=None,
        min_length=1,
        max_length=50
    ),

    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Step 1: Start with all tickets
    query = db.query(models.Ticket)

    # Step 2: Apply role-based access
    if current_user.role == "customer":
        query = query.filter(
            models.Ticket.customer_id == current_user.id
        )

    elif current_user.role == "agent":
        query = query.filter(
            models.Ticket.assigned_agent_id == current_user.id
        )

    elif current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view tickets"
        )

    # Step 3: Search by title or description
    if search:
        search_term = search.strip()

        if search_term:
            query = query.filter(
                models.Ticket.title.ilike(f"%{search_term}%")
                |
                models.Ticket.description.ilike(f"%{search_term}%")
            )

    # Step 4: Filter by ticket status
    if ticket_status:
        query = query.filter(
            models.Ticket.status == ticket_status
        )

    # Step 5: Filter by priority
    if priority:
        query = query.filter(
            models.Ticket.priority == priority
        )

    # Step 6: Filter by category
    if category:
        query = query.filter(
            models.Ticket.category.ilike(category.strip())
        )

    # Step 7: Count filtered tickets
    total = query.count()

    # Step 8: Calculate total pages
    total_pages = math.ceil(total / page_size)

    # Step 9: Calculate offset
    offset = (page - 1) * page_size

    # Step 10: Fetch the required page
    tickets = (
        query
        .order_by(models.Ticket.created_at.desc())
        .offset(offset)
        .limit(page_size)
        .all()
    )

    # Step 11: Return the response
    return {
        "items": tickets,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages
    }




@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket_details(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Check whether the ticket exists and the user has permission
    ticket = get_ticket_for_user(
        ticket_id,
        db,
        current_user
    )

    return ticket




@router.patch(
    "/{ticket_id}",
    response_model=TicketResponse
)
def update_ticket(
    ticket_id: int,
    ticket_data: TicketUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    # Step 1: Check ticket access
    ticket = get_ticket_for_user(
        ticket_id,
        db,
        current_user
    )

    # Step 2: Customers cannot update tickets
    if current_user.role == "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Customers cannot update tickets"
        )

    # Step 3: Get only the fields provided by the user
    update_data = ticket_data.model_dump(
        exclude_unset=True,
        exclude_none=True
    )

    # Step 4: Update fields and record history
    for field, new_value in update_data.items():

        old_value = getattr(ticket, field)

        if old_value != new_value:

            setattr(ticket, field, new_value)

            history_entry = models.TicketHistory(
                ticket_id=ticket.id,
                changed_by_id=current_user.id,
                action=f"{field.capitalize()} updated",
                old_value=str(old_value),
                new_value=str(new_value)
            )

            db.add(history_entry)

    # Step 5: Save changes
    db.commit()
    db.refresh(ticket)

    return ticket

@router.patch("/{ticket_id}/assign")
def assign_ticket(
    ticket_id: int,
    assignment_data: TicketAssign,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    # Step 1: Only admin can assign tickets
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can assign tickets"
        )

    # Step 2: Check whether the ticket exists
    ticket = (
        db.query(models.Ticket)
        .filter(models.Ticket.id == ticket_id)
        .first()
    )

    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    # Step 3: Find the selected agent
    agent = (
        db.query(models.User)
        .filter(
            models.User.id == assignment_data.assigned_agent_id
        )
        .first()
    )

    # Step 4: Validate the agent
    if agent is None or agent.role != "agent":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid agent ID. Please select a valid agent."
        )

    # Step 5: Check whether assignment actually changes
    old_agent_id = ticket.assigned_agent_id
    new_agent_id = agent.id

    if old_agent_id != new_agent_id:

        ticket.assigned_agent_id = new_agent_id

        # Step 6: Record assignment in ticket history
        history_entry = models.TicketHistory(
            ticket_id=ticket.id,
            changed_by_id=current_user.id,
            action="Ticket assigned",
            old_value=str(old_agent_id) if old_agent_id is not None else None,
            new_value=str(new_agent_id)
        )

        db.add(history_entry)

    # Step 7: Save changes
    db.commit()
    db.refresh(ticket)

    return {
        "message": "Ticket assigned successfully",
        "ticket_id": ticket.id,
        "assigned_agent_id": ticket.assigned_agent_id,
        "assigned_agent_name": agent.name
    }


@router.post(
    "/{ticket_id}/replies",
    response_model=TicketReplyResponse,
    status_code=status.HTTP_201_CREATED
)
def create_ticket_reply(
    ticket_id: int,
    reply_data: TicketReplyCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    # Check whether the user can access this ticket
    ticket = get_ticket_for_user(
        ticket_id,
        db,
        current_user
    )

    # Create the reply using the logged-in user's ID
    new_reply = models.TicketReply(
        ticket_id=ticket.id,
        author_id=current_user.id,
        message=reply_data.message
    )

    db.add(new_reply)
    db.commit()
    db.refresh(new_reply)

    return new_reply


@router.get(
    "/{ticket_id}/replies",
    response_model=list[TicketReplyResponse]
)
def get_ticket_replies(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    # Verify that the user can access this ticket
    ticket = get_ticket_for_user(
        ticket_id,
        db,
        current_user
    )

    replies = (
        db.query(models.TicketReply)
        .filter(models.TicketReply.ticket_id == ticket.id)
        .order_by(models.TicketReply.created_at.asc())
        .all()
    )

    return replies


@router.get(
    "/{ticket_id}/history",
    response_model=list[TicketHistoryResponse]
)
def get_ticket_history(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    # Check whether the user can access this ticket
    ticket = get_ticket_for_user(
        ticket_id,
        db,
        current_user
    )

    history = (
        db.query(models.TicketHistory)
        .filter(models.TicketHistory.ticket_id == ticket.id)
        .order_by(models.TicketHistory.created_at.asc())
        .all()
    )

    return history




