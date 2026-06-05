from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from backend.app.db.session import Base

class Tenant(Base):
    __tablename__ = "tenants"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    white_label_settings = Column(JSON, default=dict)

    users = relationship("User", back_populates="tenant", cascade="all, delete-orphan")
    agents = relationship("Agent", back_populates="tenant", cascade="all, delete-orphan")
    workflows = relationship("Workflow", back_populates="tenant", cascade="all, delete-orphan")
    documents = relationship("KnowledgeDocument", back_populates="tenant", cascade="all, delete-orphan")

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=True)
    role = Column(String(50), default="Viewer")  # Super Admin, Org Admin, Team Lead, Agent Manager, Analyst, Viewer
    is_active = Column(Boolean, default=True)
    mfa_enabled = Column(Boolean, default=False)
    mfa_secret = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    tenant = relationship("Tenant", back_populates="users")

class Agent(Base):
    __tablename__ = "agents"
    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    avatar = Column(String(255), nullable=True)
    model = Column(String(100), default="gpt-4o")
    system_prompt = Column(Text, nullable=True)
    tools = Column(JSON, default=list)  # List of tools enabled
    memory_config = Column(JSON, default=dict)  # Context windows, storage types
    temperature = Column(Float, default=0.7)
    max_tokens = Column(Integer, default=2048)
    context_window = Column(Integer, default=16384)
    retry_logic = Column(JSON, default=dict)  # Max retries, backoff
    human_approval_mode = Column(Boolean, default=False)
    agent_type = Column(String(100), default="Custom Agent")  # Research, Support, Coding, Marketing, etc.
    created_at = Column(DateTime, default=datetime.utcnow)

    tenant = relationship("Tenant", back_populates="agents")

class AgentTeam(Base):
    __tablename__ = "agent_teams"
    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    agent_ids = Column(JSON, default=list)  # List of Agent IDs in this team
    coordination_style = Column(String(100), default="Sequential")  # Sequential, Parallel, Hierarchical, Event-Driven
    shared_memory = Column(JSON, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow)

class Workflow(Base):
    __tablename__ = "workflows"
    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    nodes = Column(JSON, default=list)  # Node coordinates, metadata, parameters
    edges = Column(JSON, default=list)  # Connection mappings
    status = Column(String(50), default="Draft")  # Draft, Active, Archived
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    tenant = relationship("Tenant", back_populates="workflows")
    executions = relationship("WorkflowExecution", back_populates="workflow", cascade="all, delete-orphan")

class WorkflowExecution(Base):
    __tablename__ = "workflow_executions"
    id = Column(Integer, primary_key=True, index=True)
    workflow_id = Column(Integer, ForeignKey("workflows.id"), nullable=False)
    status = Column(String(50), default="Pending")  # Running, Completed, Failed, Paused
    start_time = Column(DateTime, default=datetime.utcnow)
    end_time = Column(DateTime, nullable=True)
    node_logs = Column(JSON, default=list)  # Timeline trace logs
    error_details = Column(Text, nullable=True)
    triggered_by = Column(String(255), nullable=True)

    workflow = relationship("Workflow", back_populates="executions")

class KnowledgeDocument(Base):
    __tablename__ = "knowledge_documents"
    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False)
    name = Column(String(255), nullable=False)
    source_type = Column(String(50), nullable=False)  # PDF, Website, Notion, CSV, etc.
    status = Column(String(50), default="Indexing")  # Indexing, Ready, Error
    file_path = Column(String(512), nullable=True)
    row_count = Column(Integer, default=0)
    chunk_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    tenant = relationship("Tenant", back_populates="documents")
    chunks = relationship("KnowledgeChunk", back_populates="document", cascade="all, delete-orphan")

class KnowledgeChunk(Base):
    __tablename__ = "knowledge_chunks"
    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("knowledge_documents.id"), nullable=False)
    content = Column(Text, nullable=False)
    metadata_info = Column(JSON, default=dict)
    embedding = Column(JSON, nullable=True)  # Store vector values as list of floats for generic db compatibility

    document = relationship("KnowledgeDocument", back_populates="chunks")

class MetricLog(Base):
    __tablename__ = "metric_logs"
    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    metric_type = Column(String(100), nullable=False)  # cpu_usage, memory_usage, latency, token_count, cost
    value = Column(Float, nullable=False)
    label = Column(String(255), nullable=True)  # Agent name, model name, route name

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(255), nullable=False)
    status = Column(String(100), default="Success")
    details = Column(Text, nullable=True)

class APIKey(Base):
    __tablename__ = "api_keys"
    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False)
    key_prefix = Column(String(16), nullable=False)
    key_hash = Column(String(255), nullable=False, unique=True)
    name = Column(String(255), nullable=False)
    role = Column(String(50), default="Analyst")
    rate_limit = Column(Integer, default=60)  # requests per minute
    calls_today = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    tenant_id = Column(Integer, ForeignKey("tenants.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    severity = Column(String(50), default="Warning")  # Info, Warning, Critical
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(String(50), default="Unresolved")  # Unresolved, Resolved

class AgentTaskReplay(Base):
    __tablename__ = "agent_task_replays"
    id = Column(Integer, primary_key=True, index=True)
    agent_id = Column(Integer, ForeignKey("agents.id"), nullable=False)
    session_id = Column(String(255), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    step_index = Column(Integer, nullable=False)
    step_type = Column(String(100), nullable=False)  # Thought, Action, Observation, Output
    content = Column(Text, nullable=False)
    latency = Column(Float, default=0.0)
    cost = Column(Float, default=0.0)
