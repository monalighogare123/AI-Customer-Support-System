
from app.services.ai_service import analyze_ticket

result = analyze_ticket(
    ticket_title="Unable to login",
    ticket_description="I am entering the correct password, but the application keeps showing an invalid password error."
)

print("AI Analysis Result:")
print(result)
