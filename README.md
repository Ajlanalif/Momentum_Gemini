# 🚀 Momentum — AI-Powered Student Productivity Assistant

<div align="center">

**An intelligent productivity platform that helps students organize academics, skills, and finances with AI-powered insights and personalized planning.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)](https://www.docker.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python)](https://www.python.org/)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Development](#development)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

Momentum is a comprehensive AI-powered productivity platform designed specifically for students. It combines intelligent task management, academic tracking, skill development, and financial planning into a unified system that learns from your behavior and adapts to your needs.

### Key Capabilities

- **🤖 AI-Powered Planning**: Generate personalized daily schedules using Google Gemini AI
- **📚 Academic Management**: Track courses, assignments, exams, and attendance
- **💡 Skill Development**: Build and track learning goals with AI-generated roadmaps
- **💰 Financial Intelligence**: Monitor expenses, budgets, and savings with AI insights
- **🧠 Semantic Memory**: Store and retrieve context using ChromaDB vector embeddings
- **🗺️ Mind Mapping**: Create visual knowledge maps with AI-assisted generation

---

## ✨ Features

### 📅 Daily Planning & Task Management
- AI-generated daily study plans based on your schedule and priorities
- Intelligent task rebalancing when plans change
- Real-time progress tracking and completion logging
- Adaptive scheduling that learns from your behavior

### 📖 Academic Management
- **Course Management**: Track courses, credits, and academic progress
- **Assignment Tracking**: Manage deadlines, priorities, and completion status
- **Exam Scheduling**: Plan and prepare for exams with reminders
- **Class Schedules**: Visualize your weekly timetable
- **Attendance Tracking**: Monitor class attendance and generate reports

### 🎯 Skill Development
- **Skill Tracking**: Define and track learning goals across categories
- **Milestone Management**: Break down skills into achievable milestones
- **AI Roadmap Generation**: Get personalized learning paths powered by AI
- **Resource Management**: Organize learning materials and resources
- **Progress Analytics**: Visualize skill development over time

### 💰 Financial Management
- **Expense Tracking**: Log income and expenses with categories
- **Budget Planning**: Set monthly budgets and track spending
- **Savings Goals**: Define and monitor financial objectives
- **AI Insights**: Receive intelligent recommendations for better financial habits
- **Analytics Dashboard**: Visualize spending patterns and trends

### 🧠 AI-Powered Features
- **Conversational Onboarding**: Complete setup through an AI chat interface
- **AI Chat Assistant**: Get help and answers with context-aware responses
- **Mind Map Generation**: Create visual knowledge maps from topics or skills
- **Study Plan Generation**: Generate comprehensive study plans for courses
- **Intelligent Insights**: Receive personalized recommendations and analytics

### 📝 Additional Tools
- **Habit Tracker**: Build and maintain positive daily habits
- **Journal & Notes**: Capture thoughts, ideas, and reflections
- **Mind Mapping**: Visual knowledge organization with custom node types
- **Real-time Updates**: WebSocket support for live notifications

---

## 🏗️ Architecture

Momentum follows a microservices architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                    React Frontend (Vite)                    │
│              TailwindCSS + shadcn/ui Components             │
└───────────────────────┬─────────────────────────────────────┘
                        │ REST API
                        ↓
┌─────────────────────────────────────────────────────────────┐
│              Express Backend (Node.js + TypeScript)          │
│              Prisma ORM + PostgreSQL Database                │
└───────────────────────┬─────────────────────────────────────┘
                        │ REST API
                        ↓
┌─────────────────────────────────────────────────────────────┐
│         Momentum AI Service (FastAPI + Python 3.11)         │
│                                                              │
│  ┌──────────────┐      ┌──────────────┐                    │
│  │ Gemini API   │      │  ChromaDB     │                    │
│  │ (Reasoning) │      │ (Vector Store)│                    │
│  └──────────────┘      └──────────────┘                    │
│                                                              │
│  ┌──────────────┐                                           │
│  │  LangChain   │                                           │
│  │ (RAG Chain)  │                                           │
│  └──────────────┘                                           │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

- **PostgreSQL**: Stores structured data (users, courses, tasks, finances, skills)
- **ChromaDB**: Stores semantic memory (conversation embeddings, document vectors)
- **Gemini API**: Provides AI reasoning, text generation, and embeddings
- **LangChain**: Handles document processing, chunking, and RAG patterns

### Service Communication

- **Frontend → Backend**: REST API calls only (never direct AI service access)
- **Backend → AI Service**: Orchestrates all AI operations
- **AI Service → Gemini**: Direct API calls for generation and embeddings
- **AI Service → ChromaDB**: Vector storage and retrieval

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, TypeScript, TailwindCSS, shadcn/ui |
| **Backend** | Node.js 20, Express, TypeScript, Prisma ORM |
| **AI Service** | Python 3.11, FastAPI, Uvicorn |
| **Database** | PostgreSQL 17 |
| **Vector DB** | ChromaDB (Persistent) |
| **AI/ML** | Google Gemini API (gemini-2.5-flash), LangChain |
| **Infrastructure** | Docker, Docker Compose |
| **Development** | ESLint, Prettier, TypeScript strict mode |

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Docker** (version 20.10 or later)
- **Docker Compose** (version 2.0 or later)
- **Git**
- **Google Gemini API Key** ([Get one here](https://makersuite.google.com/app/apikey))

### Verify Installation

```bash
docker --version
docker compose version
git --version
```

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Momentum
```

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```bash
# Base host for local development
BASE_HOST=http://localhost
```

Create `momentum-ai/.env` for the AI service:

```bash
# Google Gemini API Key (required)
GEMINI_API_KEY=your_gemini_api_key_here

# AI Service Configuration
GEMINI_MODEL=gemini-2.5-flash
VECTOR_DIR=./chroma_db
TEMPERATURE=0.1
PORT=8001
```

> **⚠️ Important**: The `GEMINI_API_KEY` is required for all AI features to work.

### 3. Run the Setup Script

The setup script will:
- Start all Docker containers
- Install dependencies for all services
- Run database migrations
- Seed the database with initial data
- Verify all services are running

```bash
chmod +x setup.sh
./setup.sh
```

> **Note**: On first run, the AI service may take 5-10 minutes to install Python dependencies.

### 4. Access the Application

Once setup completes, access the services:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **AI Service**: http://localhost:8001
- **Prisma Studio**: http://localhost:5555

### 5. Test Credentials

Use these credentials for initial testing:

- **Email**: `test@example.com`
- **Password**: `test123`

---

## ⚙️ Configuration

### Docker Compose Services

The project includes four main services:

#### Backend Service
- **Port**: 5000
- **Prisma Studio**: 5555
- **Environment**: Development
- **Database**: PostgreSQL (via `db` service)

#### Client Service
- **Port**: 3000
- **Framework**: Vite + React
- **Hot Reload**: Enabled

#### Momentum AI Service
- **Port**: 8001
- **Framework**: FastAPI + Uvicorn
- **Vector DB**: ChromaDB (persistent volume)
- **Auto-install**: Python dependencies installed on startup

#### Database Service
- **Port**: 5432
- **Database**: `momentum`
- **User**: `momentum`
- **Password**: `momentum`
- **Persistent**: Data stored in Docker volume

### Environment Variables

#### Root `.env`
```env
BASE_HOST=http://localhost
```

#### `momentum-ai/.env`
```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-2.5-flash
VECTOR_DIR=./chroma_db
TEMPERATURE=0.1
PORT=8001
```

---

## 💻 Development

### Starting Services

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f

# View specific service logs
docker compose logs -f momentum-ai
```

### Stopping Services

```bash
# Stop all services
docker compose down

# Stop and remove volumes (⚠️ deletes data)
docker compose down -v
```

### Database Operations

```bash
# Run migrations
docker exec backend npx prisma migrate deploy

# Generate Prisma Client
docker exec backend npx prisma generate

# Open Prisma Studio
# Visit http://localhost:5555
```

### Backend Development

```bash
# Access backend container
docker exec -it backend sh

# Install new dependencies
docker exec backend npm install <package>

# Rebuild after changes
docker compose restart backend
```

### Frontend Development

```bash
# Access client container
docker exec -it client sh

# Install new dependencies
docker exec client npm install <package>

# Frontend auto-reloads on file changes
```

### AI Service Development

```bash
# View AI service logs
docker compose logs -f momentum-ai

# Access AI service container
docker exec -it momentum-ai bash

# Install Python dependencies
docker exec momentum-ai pip install <package>
# Then update requirements.txt
```

### Clean Setup

To start fresh (removes all containers, volumes, and data):

```bash
chmod +x clean.sh
./clean.sh
```

Then run `./setup.sh` again.

---

## 📚 API Documentation

### Backend API Endpoints

Base URL: `http://localhost:5000/api`

#### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `GET /auth/me` - Get current user

#### Academics
- `GET /academics` - Get user's academic data
- `POST /academics/courses` - Create course
- `GET /academics/courses/:id` - Get course details
- `POST /academics/assignments` - Create assignment
- `GET /academics/assignments` - List assignments

#### Skills
- `GET /skills` - Get user's skills
- `POST /skills` - Create skill
- `POST /skills/:id/roadmap` - Generate AI roadmap
- `GET /skills/:id` - Get skill details

#### Finance
- `GET /finance` - Get financial data
- `POST /finance/transactions` - Add transaction
- `GET /finance/insights` - Get AI-generated insights

#### AI Features
- `POST /ai/plan` - Generate daily plan
- `POST /ai/chat` - Chat with AI assistant
- `POST /mindmaps/generate` - Generate mind map

### AI Service Endpoints

Base URL: `http://localhost:8001`

- `GET /health` - Health check
- `POST /ingest` - Store documents with embeddings
- `POST /plan` - Generate daily study plan
- `POST /complete` - Log task completion
- `POST /rebalance` - Rebalance tasks
- `POST /api/chat` - Chat endpoint
- `WS /ws/{user_id}` - WebSocket for real-time updates

---

## 📁 Project Structure

```
Momentum/
├── backend/                 # Express backend
│   ├── src/
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, validation
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── server.ts       # Entry point
│   ├── prisma/
│   │   ├── schema.prisma   # Database schema
│   │   └── migrations/     # Database migrations
│   └── package.json
│
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── pages/      # Page components
│   │   │   ├── modals/     # Modal dialogs
│   │   │   └── ui/         # shadcn/ui components
│   │   ├── lib/            # Utilities, API client
│   │   └── App.tsx         # Main app component
│   └── package.json
│
├── momentum-ai/             # FastAPI AI service
│   ├── routes/             # API route handlers
│   ├── ai_service.py       # Main FastAPI app
│   ├── requirements.txt    # Python dependencies
│   ├── .env                # AI service config
│   └── chroma_db/          # ChromaDB storage (volume)
│
├── docker-compose.yml       # Docker services config
├── setup.sh                 # Automated setup script
├── clean.sh                 # Cleanup script
└── README.md               # This file
```

---

## 🔧 Troubleshooting

### Services Not Starting

**Problem**: Containers exit immediately after starting

**Solution**:
```bash
# Check logs
docker compose logs

# Verify environment variables
docker exec backend env | grep DATABASE_URL
docker exec momentum-ai env | grep GEMINI_API_KEY

# Restart services
docker compose restart
```

### Database Connection Issues

**Problem**: Backend can't connect to database

**Solution**:
```bash
# Check database is running
docker compose ps db

# Verify connection string
docker exec backend env | grep DATABASE_URL

# Restart database
docker compose restart db
```

### AI Service Not Responding

**Problem**: AI endpoints return 500 errors

**Solution**:
```bash
# Check AI service logs
docker compose logs momentum-ai

# Verify API key is set
docker exec momentum-ai env | grep GEMINI_API_KEY

# Check if service is running
curl http://localhost:8001/health
```

### Frontend Can't Connect to Backend

**Problem**: API calls fail with CORS or connection errors

**Solution**:
```bash
# Verify backend is running
curl http://localhost:5000/api/health

# Check environment variables
docker exec client env | grep VITE_API_URL

# Restart client
docker compose restart client
```

### Prisma Client Errors

**Problem**: `@prisma/client did not initialize yet`

**Solution**:
```bash
# Generate Prisma Client
docker exec backend npx prisma generate

# Restart backend
docker compose restart backend
```

### Port Already in Use

**Problem**: Port conflict errors

**Solution**:
```bash
# Find process using port
lsof -i :3000  # or :5000, :8001, etc.

# Kill process or change port in docker-compose.yml
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript strict mode
- Use ESLint and Prettier for code formatting
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Google Gemini API](https://ai.google.dev/) for AI capabilities
- [ChromaDB](https://www.trychroma.com/) for vector storage
- [LangChain](https://www.langchain.com/) for RAG patterns
- [shadcn/ui](https://ui.shadcn.com/) for UI components
- [Prisma](https://www.prisma.io/) for database ORM

---

## 📞 Support

For issues, questions, or contributions:

- Open an issue on GitHub
- Check the [documentation](.github/instructions/copilot-instructions.md)
- Review [AI Implementation Guide](momentum-ai/AI_IMPLEMENTATION_GUIDE.md)

---

<div align="center">

**Built with ❤️ for students everywhere**

[⬆ Back to Top](#-momentum--ai-powered-student-productivity-assistant)

</div>

