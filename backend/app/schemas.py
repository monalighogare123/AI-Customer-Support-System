
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field



class TicketCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=5, max_length=200)

    description: str = Field(min_length=10)

    category: Literal[
        "Technical",
        "Billing",
        "Account",
        "General",
        "Other"
    ] = "Other"


class TicketResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    category: str
    priority: str
    status: str
    customer_id: int
    assigned_agent_id: int | None
    created_at: datetime
    updated_at: datetime | None
    
    

class TicketListResponse(BaseModel):
    items: list[TicketResponse]
    total: int
    page: int
    page_size: int
    total_pages: int



class TicketUpdate(BaseModel):
    status: Literal[
        "Open",
        "In Progress",
        "Resolved",
        "Closed"
    ] | None = None

    priority: Literal[
        "Low",
        "Medium",
        "High",
        "Critical"
    ] | None = None


class TicketAssign(BaseModel):
    assigned_agent_id: int = Field(gt=0)



class TicketReplyCreate(BaseModel):
    ticket_id: int = Field(gt=0)
    author_id: int = Field(gt=0)
    message: str = Field(min_length=1)
    
class TicketReplyCreate(BaseModel):
    message: str = Field(min_length=1)


class TicketReplyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    ticket_id: int
    author_id: int
    message: str
    created_at: datetime


class TicketHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    ticket_id: int
    changed_by_id: int | None
    action: str
    old_value: str | None
    new_value: str | None
    created_at: datetime
    
    
    
class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=128)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: str
    created_at: datetime
    
    
class UserLogin(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    
    
    


class AIAnalysisRequest(BaseModel):
    title: str = Field(min_length=5, max_length=200)
    description: str = Field(min_length=10)


class AIAnalysisResponse(BaseModel):
    category: Literal[
        "Technical",
        "Billing",
        "Account",
        "General",
        "Other"
    ]

    priority: Literal[
        "Low",
        "Medium",
        "High"
    ]

    sentiment: Literal[
        "Positive",
        "Neutral",
        "Negative"
    ]

    summary: str
    
    
class AISuggestedReplyRequest(BaseModel):
    ticket_title: str = Field(min_length=5, max_length=200)
    ticket_description: str = Field(min_length=10)
    conversation_history: str = Field(default="", max_length=10000)


class AISuggestedReplyResponse(BaseModel):
    suggested_reply: str

