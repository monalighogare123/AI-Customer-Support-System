
import os
import json

from dotenv import load_dotenv
from groq import Groq

# Load environment variables from .env
load_dotenv()

# Read Groq API key
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

# Create Groq client
if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is missing from the .env file")

client = Groq(api_key=GROQ_API_KEY)


def analyze_ticket(ticket_title: str, ticket_description: str):
    """
    Analyze a customer support ticket using Groq AI.
    """

    prompt = f"""
    You are an AI assistant for a customer support system.

    Analyze the following customer support ticket.

    Ticket Title: {ticket_title}

    Ticket Description: {ticket_description}

    Return the result in valid JSON format with these fields:

    {{
        "category": "Technical/Billing/Account/General",
        "priority": "Low/Medium/High",
        "sentiment": "Positive/Neutral/Negative",
        "summary": "A short summary of the issue"
    }}

    Return only JSON. Do not include markdown formatting.
    """

    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.2
        )

        ai_response = response.choices[0].message.content

        return json.loads(ai_response)

    except json.JSONDecodeError as error:
        raise ValueError("AI returned an invalid JSON response") from error

    except Exception as error:
        raise RuntimeError("Failed to analyze ticket using Groq") from error
    
    
    
def generate_suggested_reply(
    ticket_title: str,
    ticket_description: str,
    conversation_history: str = ""
):
    """
    Generate a professional customer support reply using Groq AI.
    """

    prompt = f"""
    You are an experienced and professional customer support agent.

    Write a helpful, polite, and easy-to-understand reply
    to the customer based on the ticket details and conversation.

    Ticket Title:
    {ticket_title}

    Ticket Description:
    {ticket_description}

    Previous Conversation:
    {conversation_history or "No previous replies."}

    Instructions:
    1. Start with a polite greeting.
    2. Understand the customer's actual problem.
    3. Provide relevant troubleshooting steps or guidance.
    4. Use simple and professional language.
    5. Do not invent information or claim that an action has been completed.
    6. Do not include unnecessary technical details.
    7. End with an offer to help further.

    Return only the suggested reply text.
    Do not include markdown formatting or explanations.
    """

    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.5,
            max_tokens=500
        )

        ai_reply = response.choices[0].message.content

        if not ai_reply or not ai_reply.strip():
            raise ValueError("AI returned an empty reply.")

        return ai_reply.strip()

    except Exception as error:
        raise RuntimeError(
            "Failed to generate suggested reply using Groq"
        ) from error
