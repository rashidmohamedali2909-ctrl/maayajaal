from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json
import logging

from backend.app.config import settings
from backend.app.db.session import engine, Base
from backend.app.services.multicast import ws_manager
from backend.app.services.supervisor import ai_supervisor

# Import routes
from backend.app.api.auth import router as auth_router
from backend.app.api.agents import router as agents_router
from backend.app.api.workflows import router as workflows_router
from backend.app.api.knowledge import router as knowledge_router
from backend.app.api.monitoring import router as monitoring_router
from backend.app.api.finops import router as finops_router
from backend.app.api.governance import router as governance_router
from backend.app.api.speech_vision import router as speech_vision_router
from backend.app.api.gateway import router as gateway_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize database schemas
logger.info("Auto-initializing database schemas...")
Base.metadata.create_all(bind=engine)
logger.info("Database schemas initialized.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Enterprise Multi-Model Agent Management Platform API Portal",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For easy local verification
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(agents_router, prefix=settings.API_V1_STR)
app.include_router(workflows_router, prefix=settings.API_V1_STR)
app.include_router(knowledge_router, prefix=settings.API_V1_STR)
app.include_router(monitoring_router, prefix=settings.API_V1_STR)
app.include_router(finops_router, prefix=settings.API_V1_STR)
app.include_router(governance_router, prefix=settings.API_V1_STR)
app.include_router(speech_vision_router, prefix=settings.API_V1_STR)
app.include_router(gateway_router, prefix=settings.API_V1_STR)

@app.get("/")
def read_root():
    return {"message": f"Welcome to the {settings.PROJECT_NAME} API Portal", "version": "1.0.0"}

# WebSocket handler for real-time telemetry updates
@app.websocket("/api/ws")
async def websocket_endpoint(websocket: WebSocket):
    await ws_manager.connect(websocket)
    logger.info("New Client connected to WebSocket telemetry stream")
    try:
        # Keep broadcasting live updates to connected dashboards
        while True:
            # Check for any inbound message (keep-alive or request)
            # Use a timeout so we can broadcast periodically
            try:
                data = await asyncio.wait_for(websocket.receive_text(), timeout=2.0)
                # Parse if needed
                payload = json.loads(data)
                if payload.get("action") == "ping":
                    await websocket.send_text(json.dumps({"type": "pong"}))
            except asyncio.TimeoutError:
                # Periodic Broadcast loop
                pass
            
            # Broadcast latest supervisor stats
            metrics = ai_supervisor.monitor_agents(None)
            await websocket.send_text(json.dumps({
                "type": "telemetry",
                "cpu": metrics["cpu_usage"],
                "memory": metrics["memory_usage"],
                "health": metrics["health_score"],
                "latency": metrics["latency"],
                "errors": metrics["error_rate"]
            }))
            
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
        logger.info("Client disconnected from WebSocket stream")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        ws_manager.disconnect(websocket)
