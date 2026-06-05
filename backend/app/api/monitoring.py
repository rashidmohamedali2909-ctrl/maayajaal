from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List, Dict, Any
import random

from backend.app.db.session import get_db
from backend.app.db.models import MetricLog, AuditLog, Alert, User, Agent
from backend.app.api.auth import get_current_user
from backend.app.services.supervisor import ai_supervisor

router = APIRouter(prefix="/monitoring", tags=["Monitoring & Diagnostics"])

# Prebuilt Task Replays for Debugging Agent Reasoning
MOCK_REPLAYS = {
    "coding-task-1": [
        {"step_index": 1, "step_type": "Thought", "content": "The user wants to resolve the failing unit tests in the authentication router. I need to first read the file requirements.txt and check the database models file.", "latency": 0.4, "cost": 0.0003},
        {"step_index": 2, "step_type": "Action", "content": "File Reader: read 'backend/app/db/models.py'", "latency": 1.1, "cost": 0.0012},
        {"step_index": 3, "step_type": "Observation", "content": "Read file successfully. Identified that the 'User' model requires a non-null 'hashed_password' but 'register' endpoint passes optional arguments.", "latency": 0.0, "cost": 0.0000},
        {"step_index": 4, "step_type": "Thought", "content": "I should modify backend/app/api/auth.py to ensure that the password hashing function receives a valid string instead of an empty parameter.", "latency": 0.5, "cost": 0.0004},
        {"step_index": 5, "step_type": "Action", "content": "File Writer: replace lines 45-52 in 'backend/app/api/auth.py' with hashed check helper", "latency": 1.4, "cost": 0.0021},
        {"step_index": 6, "step_type": "Observation", "content": "Replacement chunk successfully written. Compile check succeeded.", "latency": 0.0, "cost": 0.0000},
        {"step_index": 7, "step_type": "Thought", "content": "Let me execute unit tests to ensure that the register exception is resolved.", "latency": 0.3, "cost": 0.0002},
        {"step_index": 8, "step_type": "Action", "content": "Terminal Execute: 'pytest backend/tests/test_auth.py'", "latency": 2.5, "cost": 0.0035},
        {"step_index": 9, "step_type": "Observation", "content": "pytest result: 12 passed, 0 failed. All tests green.", "latency": 0.0, "cost": 0.0000},
        {"step_index": 10, "step_type": "Output", "content": "Successfully patched the authentication registration flow. Unit tests passed.", "latency": 0.2, "cost": 0.0001}
    ],
    "support-task-1": [
        {"step_index": 1, "step_type": "Thought", "content": "Customer claims they were billed twice for their monthly subscription. I need to fetch their invoice records from the CRM Database.", "latency": 0.3, "cost": 0.0002},
        {"step_index": 2, "step_type": "Action", "content": "CRM Database: Query client ID 'cust_9845x' transactions", "latency": 0.9, "cost": 0.0008},
        {"step_index": 3, "step_type": "Observation", "content": "Database returned 2 identical payment logs of $99.00 processed on 2026-06-01 within 4 seconds of each other. This is a duplicate API transaction error.", "latency": 0.0, "cost": 0.0000},
        {"step_index": 4, "step_type": "Thought", "content": "I should issue a refund for the duplicate transaction and notify the user via email.", "latency": 0.4, "cost": 0.0003},
        {"step_index": 5, "step_type": "Action", "content": "Refund Portal API: Refund transaction 'tx_dup_88741'", "latency": 1.8, "cost": 0.0015},
        {"step_index": 6, "step_type": "Observation", "content": "Refund successful. Transaction state updated to REFUNDED.", "latency": 0.0, "cost": 0.0000},
        {"step_index": 7, "step_type": "Output", "content": "Refund of $99.00 processed. Drafted a customer apology email explaining the transaction double-post.", "latency": 0.2, "cost": 0.0001}
    ]
}

@router.get("/metrics")
def get_metrics(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Feed monitoring graphs with real-time stats
    stats = ai_supervisor.monitor_agents(db)
    
    # Generate historical analytics data for Recharts graphs
    history = []
    now = datetime.utcnow()
    for i in range(12, 0, -1):
        time_label = (now - timedelta(hours=i)).strftime("%H:%M")
        history.append({
            "time": time_label,
            "requests": random.randint(150, 800),
            "latency": round(random.uniform(0.18, 0.95), 2),
            "errors": random.randint(0, 15),
            "tokens": random.randint(50000, 350000),
            "cost": round(random.uniform(2.5, 12.8), 2),
            "cpu": random.randint(25, 75),
            "memory": random.randint(45, 80)
        })
        
    return {
        "current": stats,
        "history": history,
        "optimizations": ai_supervisor.get_optimizations(),
        "auto_heal_log": ai_supervisor.auto_heal_log
    }

@router.get("/alerts", response_model=List[Dict[str, Any]])
def list_alerts(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Fetch alerts from database. If empty, create standard demo items
    alerts = db.query(Alert).filter(Alert.tenant_id == current_user.tenant_id).all()
    if not alerts:
        # Seed standard alerts
        alert1 = Alert(
            tenant_id=current_user.tenant_id,
            severity="Critical",
            title="Model Timeout Spike",
            message="Anthropic API returned 504 Gateway Timeout errors for 12 consecutive requests.",
            status="Unresolved"
        )
        alert2 = Alert(
            tenant_id=current_user.tenant_id,
            severity="Warning",
            title="Budget Limit Approaching",
            message="Finance workspace billing has reached 82% of its monthly allocated token budget limit.",
            status="Unresolved"
        )
        db.add(alert1)
        db.add(alert2)
        db.commit()
        alerts = [alert1, alert2]
        
    result = []
    for alert in alerts:
        result.append({
            "id": alert.id,
            "severity": alert.severity,
            "title": alert.title,
            "message": alert.message,
            "status": alert.status,
            "timestamp": alert.timestamp
        })
    return result

@router.post("/alerts/{alert_id}/resolve")
def resolve_alert(alert_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id, Alert.tenant_id == current_user.tenant_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.status = "Resolved"
    db.commit()
    return {"status": "success"}

@router.get("/audit", response_model=List[Dict[str, Any]])
def list_audit_logs(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    logs = db.query(AuditLog).filter(AuditLog.tenant_id == current_user.tenant_id).order_by(AuditLog.timestamp.desc()).limit(100).all()
    result = []
    for log in logs:
        result.append({
            "id": log.id,
            "timestamp": log.timestamp,
            "user_id": log.user_id,
            "action": log.action,
            "status": log.status,
            "details": log.details
        })
    return result

@router.get("/replays")
def list_available_replays():
    return [
        {"id": "coding-task-1", "title": "Patch Authentication Router", "type": "Coding Agent"},
        {"id": "support-task-1", "title": "Duplicate Transaction Invoice Refund", "type": "Customer Support Agent"}
    ]

@router.get("/replays/{replay_id}")
def get_replay_details(replay_id: str):
    if replay_id not in MOCK_REPLAYS:
        raise HTTPException(status_code=404, detail="Replay data not found")
    return MOCK_REPLAYS[replay_id]
