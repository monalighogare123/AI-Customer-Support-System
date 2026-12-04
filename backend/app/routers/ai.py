from fastapi import APIRouter, Depends, HTTPException, status

from app.auth.security import get_current_user, require_roles

from app.schemas import (
    AIAnalysisRequest,
    AIAnalysisResponse,
    AISuggestedReplyRequest,
    AISuggestedReplyResponse
)

from app.services.ai_service import (
    analyze_ticket,
    generate_suggested_reply
)


router = APIRouter(
    prefix="/ai",
    tags=["AI Analysis"]
)


# ==========================================
# 1. AI TICKET ANALYSIS
# ==========================================

@router.post(
    "/analyze-ticket",
    response_model=AIAnalysisResponse
)
def analyze_customer_ticket(
    ticket_data: AIAnalysisRequest,
    current_user=Depends(get_current_user)
):
    try:
        result = analyze_ticket(
            ticket_title=ticket_data.title,
            ticket_description=ticket_data.description
        )

        return result

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI service is currently unavailable. Please try again."
        )


# ==========================================
# 2. AI SUGGESTED REPLY
# ==========================================

@router.post(
    "/suggest-reply",
    response_model=AISuggestedReplyResponse
)
def suggest_customer_reply(
    reply_data: AISuggestedReplyRequest,
    current_user=Depends(
        require_roles("agent", "admin")
    )
):
    try:
        suggested_reply = generate_suggested_reply(
            ticket_title=reply_data.ticket_title,
            ticket_description=reply_data.ticket_description,
            conversation_history=reply_data.conversation_history
        )

        return {
            "suggested_reply": suggested_reply
        }

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI service is currently unavailable. Please try again."
        )