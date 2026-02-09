# AI-Powered Job Tracker

A smart job search + tracking app with AI-powered resume matching and an intelligent chat assistant.

## Architecture

```mermaid
flowchart TB
    subgraph Frontend["Frontend (React + Vite)"]
        UI[UI Components]
        Context[Context Providers]
        Services[API Services]
    end

    subgraph Backend["Backend (Node.js + Fastify)"]
        Routes[API Routes]
        AI[AI Engine]
        Parser[Resume Parser]
    end

    subgraph External["External APIs"]
        OpenAI[OpenAI API]
        Adzuna[Adzuna Jobs API]
    end

    subgraph Storage["Data Storage"]
        JSON[(JSON Files)]
    end

    UI --> Context
    Context --> Services
    Services -->|HTTP| Routes
    Routes --> AI
    Routes --> Parser
    AI -->|LangChain| OpenAI
    Routes -->|Job Fetch| Adzuna
    Routes --> JSON
```

## Data Flow

```mermaid
sequenceDiagram
    participant User
    participant React
    participant Fastify
    participant OpenAI
    participant Adzuna

    User->>React: Upload Resume
    React->>Fastify: POST /api/resume
    Fastify->>Fastify: Parse Resume
    Fastify-->>React: Resume Parsed

    User->>React: Browse Jobs
    React->>Fastify: GET /api/jobs
    Fastify->>Adzuna: Fetch Jobs
    Adzuna-->>Fastify: Job Listings
    Fastify->>OpenAI: Calculate Match Scores
    OpenAI-->>Fastify: AI Scores
    Fastify-->>React: Jobs + Match Scores
    React-->>User: Display Jobs
```

## Features

- 🔍 **Job Search** - Browse jobs from Adzuna API (or mock data)
- 📄 **Resume Upload** - Upload your resume for AI matching
- 🎯 **Smart Matching** - AI scores each job based on your resume
- 🤖 **AI Assistant** - Natural language job search and filter control
- 📊 **Application Tracking** - Track your job applications with status timeline
- 🎨 **Theme Toggle** - Light/dark mode with glassmorphism design
- 📱 **Mobile Responsive** - Hamburger menu for mobile navigation
- 📑 **Export** - Download applications as PDF or CSV
- ⭐ **Collections** - Organize saved jobs into folders

## Project Structure

```
ai-job-tracker/
├── frontend/                 # React + Vite
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Route pages
│   │   ├── context/          # React Context providers
│   │   └── services/         # API service layer
│   └── index.html
├── backend/                  # Node.js + Fastify
│   └── src/
│       ├── routes/           # API endpoints
│       ├── ai/               # LangChain/LangGraph
│       ├── services/         # Business logic
│       └── utils/            # Helpers
└── data/                     # JSON storage
```

## Quick Start

```bash
# Install all dependencies
npm run install:all

# Copy environment file and add your API keys
cp .env.example backend/.env

# Start both frontend and backend
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Test Account

- Email: `test@example.com`
- Password: `password`

## API Keys (Optional)

The app works without API keys using mock data. To enable real features:

1. **OpenAI** (AI matching): Get key from [platform.openai.com](https://platform.openai.com/api-keys)
2. **Adzuna** (Real jobs): Get key from [developer.adzuna.com](https://developer.adzuna.com)

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Recharts |
| Backend | Node.js, Fastify |
| AI | LangChain, LangGraph, OpenAI |
| Styling | CSS with Glassmorphism |
| Storage | JSON files |

## Screenshots

| Login | Dashboard | Mobile Menu |
|-------|-----------|-------------|
| Light/Dark themes | Analytics charts | Hamburger navigation |

## License

MIT
