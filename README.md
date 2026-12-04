# AI Customer Support & Ticket Management System

An AI-powered customer support platform that helps organizations manage customer queries, track support tickets, and improve response efficiency using Generative AI.

## Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Role-Based Access Control:** Separate permissions for Admin, Agent, and Customer.
- **Ticket Management:** Create, view, update, assign, and track support tickets.
- **AI Ticket Analysis:** Automatically analyze tickets and generate category, priority, sentiment, and summary.
- **AI Suggested Replies:** Generate AI-powered reply suggestions for support agents.
- **Dashboard:** View ticket statistics and recent ticket activity.
- **Ticket History:** Track updates and activities related to tickets.
- **Ticket Replies:** Allow users and support agents to communicate through ticket replies.
- **Search and Filters:** Find tickets using search, status, priority, and other filters.
- **Knowledge Base:** Browse frequently asked questions and support articles.
- **Responsive UI:** Access the application across desktop, tablet, and mobile devices.

## Tech Stack

### Frontend
- React.js
- JavaScript
- Bootstrap
- React Router
- Axios
- React Icons
- Vite

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- JWT Authentication

### Database
- PostgreSQL

### AI Integration
- Groq API
- Large Language Models (LLMs)

### Development Tools
- Git
- GitHub
- VS Code
- Postman / Swagger UI

## Project Structure

```text
AI Customer Support/
│
├── backend/
│   ├── app/
│   │   ├── auth/
│   │   ├── routers/
│   │   ├── services/
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── main.py
│   ├── tests/
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Python 3.11+
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd "AI Customer Support"
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory and configure your database connection, JWT secret, and Groq API key.

Do not upload your actual `.env` file to GitHub.

### 3. Database Setup

Create a PostgreSQL database named:

```text
ai_customer_support
```

Configure the database connection in your backend environment variables.

### 4. Run the Backend

From the backend directory:

```bash
python -m uvicorn app.main:app --reload
```

Backend API:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

## User Roles

| Role | Responsibilities |
|---|---|
| Admin | Manage tickets, assign agents, and access administrative features |
| Agent | Handle assigned tickets and respond to customer queries |
| Customer | Create tickets, view ticket status, and communicate with support agents |

## AI Capabilities

The system integrates Generative AI to make customer support more efficient.

- Analyzes ticket descriptions.
- Identifies ticket categories and priorities.
- Detects customer sentiment.
- Generates ticket summaries.
- Suggests relevant responses for support agents.

## Future Enhancements

- Email notifications for ticket updates.
- File attachments in support tickets.
- Admin-managed knowledge base.
- Advanced analytics and reporting.
- Profile management and password updates.

## Author

**Monali Gokul Ghogare**

Information Technology Graduate

[LinkedIn](https://www.linkedin.com/in/monalighogare14)

## License

This project is developed for learning and demonstration purposes.