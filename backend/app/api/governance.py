from fastapi import APIRouter, Depends
from typing import List, Dict, Any
from datetime import datetime, timedelta
import random

from backend.app.db.models import User
from backend.app.api.auth import get_current_user

router = APIRouter(prefix="/governance", tags=["AI Governance & Compliance"])

@router.get("/policies")
def get_governance_data(current_user: User = Depends(get_current_user)):
    # 1. AI Safety Policies
    active_policies = [
        {"id": 1, "name": "PII Redaction filter", "type": "Regex / NER", "enabled": True, "action": "Redact & Alert"},
        {"id": 2, "name": "Toxicity Threshold", "type": "Guardrails Classifier", "enabled": True, "action": "Block Execution"},
        {"id": 3, "name": "Explainability logging", "type": "Thought-trace capture", "enabled": True, "action": "Log To Audit"},
        {"id": 4, "name": "Financial Advice Block", "type": "Moderation API", "enabled": False, "action": "Block execution"}
    ]
    
    # 2. Risk Metrics
    risk_metrics = {
        "overall_risk_score": "Low (12/100)",
        "redacted_pii_count_today": 34,
        "blocked_prompts_today": 2,
        "compliance_audit_readiness": "94%"
    }
    
    # 3. Toxicity score trend
    now = datetime.utcnow()
    toxicity_trend = []
    for i in range(7, 0, -1):
        toxicity_trend.append({
            "date": (now - timedelta(days=i)).strftime("%Y-%m-%d"),
            "toxicity_average": round(random.uniform(0.01, 0.08), 3),
            "safety_pass_rate": round(random.uniform(99.1, 100.0), 2)
        })
        
    # 4. Compliance Checklist Status
    compliance_checklist = [
        {"standard": "GDPR", "status": "Compliant", "audited_at": "2026-05-15", "flags": 0},
        {"standard": "SOC2 Type II", "status": "In Progress", "audited_at": "Undergoing Audit", "flags": 2},
        {"standard": "HIPAA", "status": "Compliant", "audited_at": "2026-04-10", "flags": 0},
        {"standard": "ISO 27001", "status": "Compliant", "audited_at": "2026-05-02", "flags": 0},
        {"standard": "PCI DSS", "status": "Not Applicable", "audited_at": "N/A", "flags": 0}
    ]
    
    return {
        "policies": active_policies,
        "metrics": risk_metrics,
        "toxicity_trend": toxicity_trend,
        "compliance": compliance_checklist
    }

@router.post("/policies/toggle")
def toggle_policy(policy_id: int, enabled: bool):
    return {"status": "success", "policy_id": policy_id, "enabled": enabled}
