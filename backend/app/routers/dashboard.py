from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func

from app import models
from app.database import get_db
from app.auth.security import get_current_user


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)



@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Step 1: Start with all tickets
    query = db.query(models.Ticket)

    # Step 2: Apply role-based filtering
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
            detail="You do not have permission to view dashboard"
        )

    # Step 3: Calculate total tickets
    total_tickets = query.count()

    # Step 4: Calculate tickets by status
    status_results = (
        query.with_entities(
            models.Ticket.status,
            func.count(models.Ticket.id)
        )
        .group_by(models.Ticket.status)
        .all()
    )

    status_counts = {
        "Open": 0,
        "In Progress": 0,
        "Resolved": 0,
        "Closed": 0
    }

    for ticket_status, count in status_results:
        status_counts[ticket_status] = count

    # Step 5: Calculate tickets by priority
    priority_results = (
        query.with_entities(
            models.Ticket.priority,
            func.count(models.Ticket.id)
        )
        .group_by(models.Ticket.priority)
        .all()
    )

    priority_counts = {
        "Low": 0,
        "Medium": 0,
        "High": 0,
        "Critical": 0
    }

    for ticket_priority, count in priority_results:
        priority_counts[ticket_priority] = count

    # Step 6: Calculate tickets by category
    category_results = (
        query.with_entities(
            models.Ticket.category,
            func.count(models.Ticket.id)
        )
        .group_by(models.Ticket.category)
        .all()
    )

    category_counts = {
        category or "Uncategorized": count
        for category, count in category_results
    }

    # Step 7: Return dashboard statistics
    return {
        "total_tickets": total_tickets,

        "status_counts": status_counts,

        "priority_counts": priority_counts,

        "category_counts": category_counts
    }
