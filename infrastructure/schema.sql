-- Maayajaal AI Supervisor Console
-- Production-ready PostgreSQL Database Schema
-- Includes pgvector support for RAG embeddings and multi-model vector search

-- Enable the pgvector extension if not already present
CREATE EXTENSION IF NOT EXISTS vector;

-- 1. Tenants (Organizations/Workspaces)
CREATE TABLE IF NOT EXISTS tenants (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    white_label_settings JSONB DEFAULT '{}'::jsonb
);

-- 2. Users (RBAC management)
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(50) DEFAULT 'Viewer', -- 'Super Admin', 'Org Admin', 'Team Lead', 'Agent Manager', 'Analyst', 'Viewer'
    is_active BOOLEAN DEFAULT TRUE,
    mfa_enabled BOOLEAN DEFAULT FALSE,
    mfa_secret VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for email-based lookup during login
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_tenant ON users(tenant_id);

-- 3. Agents
CREATE TABLE IF NOT EXISTS agents (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    avatar VARCHAR(255),
    model VARCHAR(100) DEFAULT 'gpt-4o',
    system_prompt TEXT,
    tools JSONB DEFAULT '[]'::jsonb,
    memory_config JSONB DEFAULT '{}'::jsonb,
    temperature DOUBLE PRECISION DEFAULT 0.7,
    max_tokens INTEGER DEFAULT 2048,
    context_window INTEGER DEFAULT 16384,
    retry_logic JSONB DEFAULT '{"max_retries": 3, "backoff": "exponential"}'::jsonb,
    human_approval_mode BOOLEAN DEFAULT FALSE,
    agent_type VARCHAR(100) DEFAULT 'Custom Agent',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_agents_tenant ON agents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_agents_model ON agents(model);

-- 4. Agent Teams (Orchestration Crew)
CREATE TABLE IF NOT EXISTS agent_teams (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    agent_ids JSONB DEFAULT '[]'::jsonb, -- Array of agent primary keys
    coordination_style VARCHAR(100) DEFAULT 'Sequential', -- 'Sequential', 'Parallel', 'Hierarchical', 'Event-Driven'
    shared_memory JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_teams_tenant ON agent_teams(tenant_id);

-- 5. Workflows
CREATE TABLE IF NOT EXISTS workflows (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    nodes JSONB DEFAULT '[]'::jsonb,
    edges JSONB DEFAULT '[]'::jsonb,
    status VARCHAR(50) DEFAULT 'Draft', -- 'Draft', 'Active', 'Archived'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_workflows_tenant ON workflows(tenant_id);
CREATE INDEX IF NOT EXISTS idx_workflows_status ON workflows(status);

-- 6. Workflow Executions (History tracking)
CREATE TABLE IF NOT EXISTS workflow_executions (
    id SERIAL PRIMARY KEY,
    workflow_id INTEGER NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'Pending', -- 'Pending', 'Running', 'Completed', 'Failed', 'Paused'
    start_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP WITH TIME ZONE,
    node_logs JSONB DEFAULT '[]'::jsonb,
    error_details TEXT,
    triggered_by VARCHAR(255)
);

CREATE INDEX IF NOT EXISTS idx_executions_workflow ON workflow_executions(workflow_id);
CREATE INDEX IF NOT EXISTS idx_executions_status ON workflow_executions(status);

-- 7. Knowledge Documents
CREATE TABLE IF NOT EXISTS knowledge_documents (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    source_type VARCHAR(50) NOT NULL, -- 'PDF', 'Website', 'Notion', 'CSV', 'YouTube', etc.
    status VARCHAR(50) DEFAULT 'Indexing', -- 'Indexing', 'Ready', 'Error'
    file_path VARCHAR(512),
    row_count INTEGER DEFAULT 0,
    chunk_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_documents_tenant ON knowledge_documents(tenant_id);

-- 8. Knowledge Chunks (with 1536-dim vector embeddings for RAG)
CREATE TABLE IF NOT EXISTS knowledge_chunks (
    id SERIAL PRIMARY KEY,
    document_id INTEGER NOT NULL REFERENCES knowledge_documents(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    metadata_info JSONB DEFAULT '{}'::jsonb,
    embedding VECTOR(1536) -- Standard size for OpenAI text-embedding-3-small/ada-002 models
);

CREATE INDEX IF NOT EXISTS idx_chunks_document ON knowledge_chunks(document_id);

-- HNSW Vector index for fast cosine similarity RAG search
CREATE INDEX IF NOT EXISTS knowledge_chunks_embedding_hnsw_idx 
ON knowledge_chunks 
USING hnsw (embedding vector_cosine_ops);

-- 9. Metric Logs (Telemetry, FinOps, Resource usage)
CREATE TABLE IF NOT EXISTS metric_logs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    metric_type VARCHAR(100) NOT NULL, -- 'cpu_usage', 'memory_usage', 'latency', 'token_count', 'cost'
    value DOUBLE PRECISION NOT NULL,
    label VARCHAR(255)
);

CREATE INDEX IF NOT EXISTS idx_metrics_tenant ON metric_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_metrics_type_timestamp ON metric_logs(metric_type, timestamp DESC);

-- 10. Audit Logs (Compliance & Security)
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(255) NOT NULL,
    status VARCHAR(100) DEFAULT 'Success',
    details TEXT
);

CREATE INDEX IF NOT EXISTS idx_audit_tenant ON audit_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp DESC);

-- 11. API Keys (API Gateway client access)
CREATE TABLE IF NOT EXISTS api_keys (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    key_prefix VARCHAR(16) NOT NULL,
    key_hash VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'Analyst',
    rate_limit INTEGER DEFAULT 60, -- requests per minute
    calls_today INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_apikeys_hash ON api_keys(key_hash);
CREATE INDEX IF NOT EXISTS idx_apikeys_tenant ON api_keys(tenant_id);

-- 12. Alerts (Anomaly detection, cost threshold notifications)
CREATE TABLE IF NOT EXISTS alerts (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    severity VARCHAR(50) DEFAULT 'Warning', -- 'Info', 'Warning', 'Critical'
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'Unresolved' -- 'Unresolved', 'Resolved'
);

CREATE INDEX IF NOT EXISTS idx_alerts_tenant_status ON alerts(tenant_id, status);

-- 13. Agent Task Replays (Step-by-step decision trees)
CREATE TABLE IF NOT EXISTS agent_task_replays (
    id SERIAL PRIMARY KEY,
    agent_id INTEGER NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    session_id VARCHAR(255) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    step_index INTEGER NOT NULL,
    step_type VARCHAR(100) NOT NULL, -- 'Thought', 'Action', 'Observation', 'Output'
    content TEXT NOT NULL,
    latency DOUBLE PRECISION DEFAULT 0.0,
    cost DOUBLE PRECISION DEFAULT 0.0
);

CREATE INDEX IF NOT EXISTS idx_replays_agent_session ON agent_task_replays(agent_id, session_id);
