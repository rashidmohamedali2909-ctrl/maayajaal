from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Dict, Any
import random

from backend.app.db.session import get_db
from backend.app.db.models import User
from backend.app.api.auth import get_current_user

router = APIRouter(prefix="/finops", tags=["FinOps Portal"])

@router.get("/costs")
def get_finops_data(current_user: User = Depends(get_current_user)):
    # Simulating structural FinOps metrics for Recharts rendering
    
    # 1. Costs by Department
    department_costs = [
        {"department": "Engineering", "cost": 1240.50, "tokens": 42000000},
        {"department": "Customer Support", "cost": 310.20, "tokens": 62000000},
        {"department": "Marketing", "cost": 650.45, "tokens": 15000000},
        {"department": "Sales Operations", "cost": 412.10, "tokens": 12000000},
        {"department": "Finance & Audit", "cost": 180.80, "tokens": 4500000}
    ]
    
    # 2. Costs by Model
    model_costs = [
        {"model": "gpt-4o", "cost": 1420.05},
        {"model": "claude-3-5-sonnet", "cost": 890.30},
        {"model": "gemini-1.5-pro", "cost": 210.15},
        {"model": "deepseek-v3", "cost": 32.40},
        {"model": "llama-3-70b", "cost": 12.50},
        {"model": "grok-2", "cost": 228.65}
    ]
    
    # 3. Monthly target budgets
    budgets = {
        "monthly_limit": 5000.00,
        "current_spend": 2794.05,
        "forecasted_spend": 3950.00,
        "department_caps": {
            "Engineering": 2000.00,
            "Customer Support": 500.00,
            "Marketing": 1000.00,
            "Sales Operations": 800.00,
            "Finance & Audit": 700.00
        }
    }
    
    # 4. Optimization Recommendations
    optimization_suggestions = [
        {
            "id": 101,
            "title": "Model Downscaling",
            "description": "Switch support QA automation workflows from Claude-3-5-Sonnet to DeepSeek-V3 for semantic comparison. Expected monthly savings: $420.00.",
            "status": "Recommended",
            "savings_estimate": 420.00
        },
        {
            "id": 102,
            "title": "Unused Cache Policy",
            "description": "Enable Prompt Caching on Claude-3-5-Sonnet API headers in the research workspace. Caching hits can reduce input cost by up to 50%.",
            "status": "Active",
            "savings_estimate": 150.00
        },
        {
            "id": 103,
            "title": "Token Window Cap",
            "description": "Cap Developer coding agent context window to 32k tokens instead of default 128k when running batch review loops.",
            "status": "Recommended",
            "savings_estimate": 280.00
        }
    ]
    
    return {
        "departments": department_costs,
        "models": model_costs,
        "budgets": budgets,
        "suggestions": optimization_suggestions
    }

@router.post("/optimize/apply")
def apply_optimization(suggestion_id: int):
    # Returns trigger status
    return {"status": "success", "message": f"Optimization recommendation {suggestion_id} successfully applied to routing engine policies."}
