from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from pydantic import BaseModel, Field
import json

from backend.app.db.session import get_db
from backend.app.db.models import Agent, AgentTeam, User, AuditLog
from backend.app.api.auth import get_current_user

router = APIRouter(prefix="/agents", tags=["Agent Management"])

class AgentSchema(BaseModel):
    name: str
    description: str = ""
    avatar: str = ""
    model: str = "gpt-4o"
    system_prompt: str = ""
    tools: List[str] = []
    memory_config: Dict[str, Any] = {}
    temperature: float = 0.7
    max_tokens: int = 2048
    context_window: int = 16384
    retry_logic: Dict[str, Any] = {"max_retries": 3, "backoff": "exponential"}
    human_approval_mode: bool = False
    agent_type: str = "Custom Agent"

class TeamSchema(BaseModel):
    name: str
    description: str = ""
    agent_ids: List[int]
    coordination_style: str = "Sequential"  # Sequential, Parallel, Hierarchical, Event-Driven
    shared_memory: Dict[str, Any] = {}

# Mock Marketplace templates
MARKETPLACE_TEMPLATES = [
    {
        "name": "Auto-Coder Pro",
        "description": "State-of-the-art software engineering agent optimized for debugging, code generation, and test creation.",
        "avatar": "https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        "model": "claude-3-5-sonnet",
        "system_prompt": "You are Auto-Coder Pro, an expert software developer. Write clean, modular code following the best engineering practices.",
        "tools": ["File Reader", "File Writer", "Terminal Execute", "GitHub Search"],
        "agent_type": "Coding Agent",
        "rating": 4.9,
        "installs": 1420,
        "cost_rate": "$0.015 / 1k tokens"
    },
    {
        "name": "FinAnalyst Bot",
        "description": "Analyzes balance sheets, cash flows, stock trends, and summarizes earning call transcripts.",
        "avatar": "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        "model": "gpt-4o",
        "system_prompt": "You are FinAnalyst Bot, a senior financial analyst. Synthesize financial data into executive summaries with key ratios.",
        "tools": ["Stock Price API", "PDF Reader", "Calculator"],
        "agent_type": "Finance Agent",
        "rating": 4.7,
        "installs": 820,
        "cost_rate": "$0.02 / 1k tokens"
    },
    {
        "name": "SupportBot 3000",
        "description": "Customer support specialist capable of addressing user tickets, refund policies, and API issues.",
        "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        "model": "gemini-1.5-pro",
        "system_prompt": "You are SupportBot, a customer service specialist. Be polite, clear, and helpful.",
        "tools": ["CRM Database", "Jira API Finder", "Email Writer"],
        "agent_type": "Customer Support Agent",
        "rating": 4.6,
        "installs": 2100,
        "cost_rate": "$0.005 / 1k tokens"
    }
]

@router.get("", response_model=List[Dict[str, Any]])
def list_agents(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    agents = db.query(Agent).filter(Agent.tenant_id == current_user.tenant_id).all()
    # Map models to dictionaries
    result = []
    for agent in agents:
        result.append({
            "id": agent.id,
            "name": agent.name,
            "description": agent.description,
            "avatar": agent.avatar,
            "model": agent.model,
            "system_prompt": agent.system_prompt,
            "tools": agent.tools,
            "memory_config": agent.memory_config,
            "temperature": agent.temperature,
            "max_tokens": agent.max_tokens,
            "context_window": agent.context_window,
            "retry_logic": agent.retry_logic,
            "human_approval_mode": agent.human_approval_mode,
            "agent_type": agent.agent_type,
            "created_at": agent.created_at
        })
    return result

@router.post("", response_model=Dict[str, Any])
def create_agent(agent_in: AgentSchema, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    agent = Agent(
        tenant_id=current_user.tenant_id,
        **agent_in.dict()
    )
    db.add(agent)
    db.commit()
    db.refresh(agent)
    
    # Audit log
    audit = AuditLog(
        tenant_id=current_user.tenant_id,
        user_id=current_user.id,
        action="Agent Created",
        details=f"Agent '{agent.name}' created by {current_user.email}"
    )
    db.add(audit)
    db.commit()

    return {"status": "success", "agent_id": agent.id, "name": agent.name}

@router.post("/{agent_id}/clone", response_model=Dict[str, Any])
def clone_agent(agent_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == agent_id, Agent.tenant_id == current_user.tenant_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
        
    cloned_agent = Agent(
        tenant_id=current_user.tenant_id,
        name=f"{agent.name} (Copy)",
        description=agent.description,
        avatar=agent.avatar,
        model=agent.model,
        system_prompt=agent.system_prompt,
        tools=agent.tools,
        memory_config=agent.memory_config,
        temperature=agent.temperature,
        max_tokens=agent.max_tokens,
        context_window=agent.context_window,
        retry_logic=agent.retry_logic,
        human_approval_mode=agent.human_approval_mode,
        agent_type=agent.agent_type
    )
    db.add(cloned_agent)
    db.commit()
    db.refresh(cloned_agent)
    
    return {"status": "success", "cloned_id": cloned_agent.id, "name": cloned_agent.name}

@router.put("/{agent_id}", response_model=Dict[str, Any])
def update_agent(agent_id: int, agent_in: AgentSchema, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == agent_id, Agent.tenant_id == current_user.tenant_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
        
    for var, value in agent_in.dict().items():
        setattr(agent, var, value)
    db.commit()
    return {"status": "success", "agent_id": agent.id}

@router.delete("/{agent_id}")
def delete_agent(agent_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    agent = db.query(Agent).filter(Agent.id == agent_id, Agent.tenant_id == current_user.tenant_id).first()
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
        
    db.delete(agent)
    db.commit()
    return {"status": "success", "message": f"Agent {agent_id} deleted successfully"}

@router.get("/marketplace", response_model=List[Dict[str, Any]])
def get_marketplace_agents():
    # Return featured/trending pre-configured agents
    return MARKETPLACE_TEMPLATES

@router.post("/marketplace/install")
def install_marketplace_agent(template_name: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    template = next((t for t in MARKETPLACE_TEMPLATES if t["name"] == template_name), None)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
        
    agent = Agent(
        tenant_id=current_user.tenant_id,
        name=template["name"],
        description=template["description"],
        avatar=template["avatar"],
        model=template["model"],
        system_prompt=template["system_prompt"],
        tools=template["tools"],
        agent_type=template["agent_type"]
    )
    db.add(agent)
    db.commit()
    db.refresh(agent)
    
    # Audit log
    audit = AuditLog(
        tenant_id=current_user.tenant_id,
        user_id=current_user.id,
        action="Agent Marketplace Installation",
        details=f"Installed marketplace agent '{agent.name}'"
    )
    db.add(audit)
    db.commit()
    
    return {"status": "success", "agent_id": agent.id}

# Team Routes
@router.get("/teams", response_model=List[Dict[str, Any]])
def list_teams(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    teams = db.query(AgentTeam).filter(AgentTeam.tenant_id == current_user.tenant_id).all()
    result = []
    for team in teams:
        result.append({
            "id": team.id,
            "name": team.name,
            "description": team.description,
            "agent_ids": team.agent_ids,
            "coordination_style": team.coordination_style,
            "shared_memory": team.shared_memory,
            "created_at": team.created_at
        })
    return result

@router.post("/teams")
def create_team(team_in: TeamSchema, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    team = AgentTeam(
        tenant_id=current_user.tenant_id,
        **team_in.dict()
    )
    db.add(team)
    db.commit()
    db.refresh(team)
    return {"status": "success", "team_id": team.id, "name": team.name}

@router.delete("/teams/{team_id}")
def delete_team(team_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    team = db.query(AgentTeam).filter(AgentTeam.id == team_id, AgentTeam.tenant_id == current_user.tenant_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    db.delete(team)
    db.commit()
    return {"status": "success"}
