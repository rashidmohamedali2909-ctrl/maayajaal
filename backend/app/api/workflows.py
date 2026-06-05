from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Dict, Any
from pydantic import BaseModel
import random
import time

from backend.app.db.session import get_db
from backend.app.db.models import Workflow, WorkflowExecution, User, AuditLog
from backend.app.api.auth import get_current_user
from backend.app.services.supervisor import ai_supervisor

router = APIRouter(prefix="/workflows", tags=["Workflow Builder"])

class WorkflowSchema(BaseModel):
    name: str
    description: str = ""
    nodes: List[Dict[str, Any]] = []
    edges: List[Dict[str, Any]] = []
    status: str = "Draft"

def run_workflow_simulation(workflow_id: int, execution_id: int, db_session_factory):
    # Runs in background to simulate node execution trace logs
    db = db_session_factory()
    try:
        execution = db.query(WorkflowExecution).filter(WorkflowExecution.id == execution_id).first()
        workflow = db.query(Workflow).filter(Workflow.id == workflow_id).first()
        if not execution or not workflow:
            return
            
        execution.status = "Running"
        db.commit()
        
        node_logs = []
        nodes = workflow.nodes
        edges = workflow.edges
        
        # Simulate processing step-by-step
        # 1. Trigger
        trigger_node = next((n for n in nodes if n.get("type") == "trigger"), None)
        trigger_name = trigger_node.get("data", {}).get("name", "Trigger Event") if trigger_node else "Webhook Trigger"
        node_logs.append({
            "node_id": trigger_node.get("id") if trigger_node else "1",
            "name": trigger_name,
            "type": "Trigger Node",
            "status": "Completed",
            "message": "Received request payload successfully.",
            "timestamp": datetime.utcnow().isoformat()
        })
        execution.node_logs = node_logs
        db.commit()
        time.sleep(1.0)
        
        # 2. Decision / Condition
        decision_node = next((n for n in nodes if n.get("type") == "decision"), None)
        if decision_node:
            node_logs.append({
                "node_id": decision_node.get("id"),
                "name": decision_node.get("data", {}).get("name", "Condition Check"),
                "type": "Decision Node",
                "status": "Completed",
                "message": "Condition evaluates to: TRUE (Score > 0.85). Routing to AI Agent.",
                "timestamp": datetime.utcnow().isoformat()
            })
            execution.node_logs = node_logs
            db.commit()
            time.sleep(1.0)

        # 3. Agent / LLM
        agent_node = next((n for n in nodes if n.get("type") == "agent"), None)
        if agent_node:
            agent_name = agent_node.get("data", {}).get("name", "Supervisor Agent")
            
            # Simulate a 10% chance of failure that requires Supervisor Auto-healing
            should_fail = random.random() < 0.15
            if should_fail:
                node_logs.append({
                    "node_id": agent_node.get("id"),
                    "name": agent_name,
                    "type": "Agent Node",
                    "status": "Failed",
                    "message": "LLM Service Timeout: API key authentication exceeded limit rate.",
                    "timestamp": datetime.utcnow().isoformat()
                })
                execution.node_logs = node_logs
                execution.status = "Failed"
                execution.error_details = "API key rate limit exceeded inside agent node block."
                db.commit()
                
                # Supervisor catches the failure and auto-heals
                ai_supervisor.detect_and_heal_failure(
                    workflow_name=workflow.name,
                    node_id=agent_node.get("id"),
                    error_msg="LLM Service Timeout (API limit)"
                )
                
                # Auto-heal: rerun with secondary Llama-3-70b
                time.sleep(1.5)
                execution.status = "Running"
                node_logs.append({
                    "node_id": agent_node.get("id"),
                    "name": agent_name,
                    "type": "Agent Node",
                    "status": "Completed",
                    "message": "[AUTO-HEALED] Switched endpoint routing to fallback model Llama-3-70b. Processed successfully.",
                    "timestamp": datetime.utcnow().isoformat()
                })
                execution.node_logs = node_logs
                db.commit()
            else:
                node_logs.append({
                    "node_id": agent_node.get("id"),
                    "name": agent_name,
                    "type": "Agent Node",
                    "status": "Completed",
                    "message": "Agent formulated response and called DB update tool.",
                    "timestamp": datetime.utcnow().isoformat()
                })
                execution.node_logs = node_logs
                db.commit()
            time.sleep(1.5)

        # 4. Output / Integration
        integration_node = next((n for n in nodes if n.get("type") == "integration" or n.get("type") == "api"), None)
        integration_name = integration_node.get("data", {}).get("name", "Slack Output") if integration_node else "Database Node"
        node_logs.append({
            "node_id": integration_node.get("id") if integration_node else "4",
            "name": integration_name,
            "type": "Integration Node",
            "status": "Completed",
            "message": "Payload exported and synchronized successfully.",
            "timestamp": datetime.utcnow().isoformat()
        })
        
        execution.node_logs = node_logs
        execution.status = "Completed"
        execution.end_time = datetime.utcnow()
        db.commit()

    except Exception as e:
        if execution:
            execution.status = "Failed"
            execution.error_details = str(e)
            db.commit()
    finally:
        db.close()

@router.get("", response_model=List[Dict[str, Any]])
def list_workflows(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    workflows = db.query(Workflow).filter(Workflow.tenant_id == current_user.tenant_id).all()
    result = []
    for wf in workflows:
        result.append({
            "id": wf.id,
            "name": wf.name,
            "description": wf.description,
            "nodes": wf.nodes,
            "edges": wf.edges,
            "status": wf.status,
            "created_at": wf.created_at,
            "updated_at": wf.updated_at
        })
    return result

@router.post("")
def create_workflow(wf_in: WorkflowSchema, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    workflow = Workflow(
        tenant_id=current_user.tenant_id,
        name=wf_in.name,
        description=wf_in.description,
        nodes=wf_in.nodes,
        edges=wf_in.edges,
        status=wf_in.status
    )
    db.add(workflow)
    db.commit()
    db.refresh(workflow)
    return {"status": "success", "workflow_id": workflow.id, "name": workflow.name}

@router.put("/{workflow_id}")
def update_workflow(workflow_id: int, wf_in: WorkflowSchema, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    workflow = db.query(Workflow).filter(Workflow.id == workflow_id, Workflow.tenant_id == current_user.tenant_id).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
        
    workflow.name = wf_in.name
    workflow.description = wf_in.description
    workflow.nodes = wf_in.nodes
    workflow.edges = wf_in.edges
    workflow.status = wf_in.status
    db.commit()
    return {"status": "success", "workflow_id": workflow.id}

@router.delete("/{workflow_id}")
def delete_workflow(workflow_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    workflow = db.query(Workflow).filter(Workflow.id == workflow_id, Workflow.tenant_id == current_user.tenant_id).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    db.delete(workflow)
    db.commit()
    return {"status": "success"}

@router.post("/{workflow_id}/execute")
def execute_workflow(workflow_id: int, background_tasks: BackgroundTasks, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    workflow = db.query(Workflow).filter(Workflow.id == workflow_id, Workflow.tenant_id == current_user.tenant_id).first()
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
        
    execution = WorkflowExecution(
        workflow_id=workflow.id,
        status="Pending",
        triggered_by=current_user.email
    )
    db.add(execution)
    db.commit()
    db.refresh(execution)
    
    # Audit log
    audit = AuditLog(
        tenant_id=current_user.tenant_id,
        user_id=current_user.id,
        action="Workflow Executed",
        details=f"Triggered execution for workflow '{workflow.name}' (Execution ID: {execution.id})"
    )
    db.add(audit)
    db.commit()
    
    # Run simulation in the background
    from backend.app.db.session import SessionLocal
    background_tasks.add_task(run_workflow_simulation, workflow.id, execution.id, SessionLocal)
    
    return {"status": "success", "execution_id": execution.id}

@router.get("/{workflow_id}/executions", response_model=List[Dict[str, Any]])
def get_executions(workflow_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    executions = db.query(WorkflowExecution).filter(WorkflowExecution.workflow_id == workflow_id).order_by(WorkflowExecution.start_time.desc()).all()
    result = []
    for ex in executions:
        result.append({
            "id": ex.id,
            "status": ex.status,
            "start_time": ex.start_time,
            "end_time": ex.end_time,
            "node_logs": ex.node_logs,
            "error_details": ex.error_details,
            "triggered_by": ex.triggered_by
        })
    return result
