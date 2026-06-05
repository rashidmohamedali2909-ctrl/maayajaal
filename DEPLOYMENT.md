# Maayajaal AI Supervisor Console - Production Deployment Manual

This documentation provides comprehensive details for configuring, running, and deploying the **Maayajaal AI Supervisor Console** across local, containerized, and cloud-native Kubernetes environments.

---

## 1. System Architecture Overview

```mermaid
graph TD
    Client[Web/Mobile Browser] -->|HTTP / WebSockets| Ingress[Kubernetes Ingress / Nginx Proxy]
    Ingress -->|Static Files / Port 80| Frontend[React 19 Frontend - Vite]
    Ingress -->|REST & Telemetry / Port 8000| Backend[FastAPI Backend Application]
    Backend -->|Cache & WS Sub/Pub| Redis[(Redis Cache / Broker)]
    Backend -->|Relational & Vectors| Postgres[(PostgreSQL + pgvector)]
    Backend -->|Background Tasks| Celery[Celery Task Worker]
    Celery -->|Task Progress| Redis
```

* **Frontend**: Compiled using Vite, built with React 19, TypeScript, Tailwind CSS, Framer Motion, and Recharts. Served via Nginx in containerized environments.
* **Backend**: Powered by FastAPI (Python), using async endpoints for high throughput and WebSockets for real-time telemetry streaming.
* **Database**: PostgreSQL with the `pgvector` extension for storing and searching multi-model context embeddings.
* **Cache & Message Broker**: Redis serves as the cache, Celery message broker, and WebSocket pub/sub engine.

---

## 2. Production Folder Structure

The repository is structured to maintain clean separation of concerns:

```text
├── backend/
│   ├── app/
│   │   ├── api/             # FastAPI Endpoint Routers
│   │   │   ├── agents.py      # CRUD for agents & teams
│   │   │   ├── auth.py        # OAuth2, MFA, and JWT tokens
│   │   │   ├── workflows.py   # Flow node configurations
│   │   │   └── ...            # Other view APIs
│   │   ├── db/              # SQLAlchemy Database settings & models
│   │   │   ├── models.py      # ORM Class Schemas
│   │   │   └── session.py     # Session creators & failbacks
│   │   ├── services/        # Business Logic & Supervisor loop
│   │   │   ├── supervisor.py  # Master AI supervisor system
│   │   │   └── ...            
│   │   └── main.py          # Application Entry & Router Registration
│   ├── run.py               # Uvicorn launcher
│   └── requirements.txt     # Python production libraries
├── frontend/
│   ├── src/
│   │   ├── views/           # UI Components representing sidebar items
│   │   ├── App.tsx          # Main layout and Sidebar router
│   │   ├── store.ts         # Zustand state management
│   │   └── main.tsx         # React root mounting
│   ├── index.html           # Document wrapper & SEO metadata
│   ├── tailwind.config.js   # Style configurations
│   └── vite.config.ts       # Proxy & server routing configuration
├── infrastructure/
│   ├── Dockerfile.backend   # Backend image spec
│   ├── Dockerfile.frontend  # Nginx-based React bundle host
│   ├── docker-compose.yml   # Multi-container local execution composition
│   ├── kubernetes.yaml      # Kubernetes deployments, services, ingress manifests
│   ├── schema.sql           # PostgreSQL & pgvector schema layout
│   └── github-actions-ci.yml# Automated testing and container publication
└── DEPLOYMENT.md            # Deployment reference guide
```

---

## 3. Local Setup & Development

### Prerequisite Checklist
* Python 3.12+ (or 3.14+)
* Node.js v20+ / NPM v10+
* SQLite (for local fallback) or PostgreSQL with `pgvector` enabled
* Redis server (running locally on port `6379`)

### Running the Backend
1. Create a virtual environment and install requirements:
   ```powershell
   cd backend
   python -m venv venv
   # Windows Activation:
   .\venv\Scripts\activate
   # Linux/MacOS Activation:
   source venv/bin/activate

   pip install -r requirements.txt
   ```
2. Start the local server:
   ```powershell
   # Navigate to the workspace root:
   cd ..
   # Set PYTHONPATH and start uvicorn
   $env:PYTHONPATH="."
   python backend/run.py
   ```
   *The backend will boot on `http://127.0.0.1:8000`.*

### Running the Frontend
1. Open a new terminal in the `frontend` folder:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   *The frontend dev server will start on `http://127.0.0.1:3000/`.*

---

## 4. Containerization & Docker Compose

To test the entire multi-container architecture locally using Docker, use the configurations in `/infrastructure`:

1. Navigate to the root directory.
2. Spin up PostgreSQL, Redis, Frontend, and Backend services simultaneously:
   ```bash
   docker-compose -f infrastructure/docker-compose.yml up --build -d
   ```
3. Services will expose:
   * **Frontend Application**: `http://localhost` (Port 80)
   * **Backend REST API**: `http://localhost:8000`
   * **PostgreSQL Database**: `http://localhost:5432`

---

## 5. Kubernetes Orchestration

Deployments are coordinated using standard Kubernetes declarations inside the `infrastructure/kubernetes.yaml` file.

1. **Deploy all pods, services, and routing rules**:
   ```bash
   kubectl apply -f infrastructure/kubernetes.yaml
   ```
2. **Accessing the Console**:
   The `supervisor-ingress` resources route incoming traffic based on path prefixes:
   * Traffic matching `/api` goes to the backend service.
   * Traffic matching `/` goes to the React frontend.
   * Modify the host binding annotations in `kubernetes.yaml` to specify your public cloud domain names.

---

## 6. Authentication & Security (RBAC)

The console operates on a secure-by-default architecture:
* **JWT Tokens**: All routes are authenticated via JSON Web Tokens passed in request authorization headers.
* **MFA**: Support for Multi-Factor Authentication token generation (TOTP) is modeled in the database schema.
* **Role-Based Access Control**:
  * `Super Admin`: Global read-write, tenant isolation control, platform settings.
  * `Org Admin`: Workspace settings, organization configuration.
  * `Team Lead`: Crew configurations and workflow builders.
  * `Agent Manager`: Agent creation, prompt editing, tool bindings.
  * `Analyst`: Dashboard views, monitoring audits, logs.
  * `Viewer`: Read-only access to stats.

---

## 7. CI/CD Pipeline

The GitHub Actions workflow defined in `/infrastructure/github-actions-ci.yml` is triggered automatically on pushes to `main` and `develop` branches:
1. **Quality Check**: Runs code linters and Python `pytest` suites.
2. **Compile Verification**: Runs `tsc` compiler and Vite production build.
3. **Build & Package**: Builds final multi-stage Docker images for both services and publishes them to the remote image registry.
