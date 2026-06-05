import React, { useState, useEffect } from 'react';
import { 
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import { 
  Bot, ShieldAlert, Cpu, Layers, DollarSign, Database, 
  Key, ShieldCheck, Settings, Users, Server, Play, 
  RefreshCw, CheckCircle, AlertTriangle, AlertCircle, FileText, CheckCircle2,
  Lock, Network, FileDown, Plus, Trash2, Edit, HelpCircle
} from 'lucide-react';
import { useStore } from '../store';

// ==========================================
// 1. MARKETPLACE VIEW
// ==========================================
export function MarketplaceView() {
  const { setAgents, agents } = useStore();
  const marketplaceItems = [
    {
      name: "Auto-Coder Pro",
      description: "State-of-the-art software engineering agent optimized for debugging, code generation, and test creation.",
      avatar: "https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=150&auto=format&fit=crop&q=60",
      model: "claude-3-5-sonnet",
      tools: ["File Reader", "File Writer", "Terminal Execute"],
      rating: 4.9,
      installs: 1420
    },
    {
      name: "FinAnalyst Bot",
      description: "Analyzes balance sheets, cash flows, stock trends, and summarizes earning call transcripts.",
      avatar: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=150&auto=format&fit=crop&q=60",
      model: "gpt-4o",
      tools: ["Stock Price API", "Calculator"],
      rating: 4.7,
      installs: 820
    },
    {
      name: "SupportBot 3000",
      description: "Customer support specialist capable of addressing user tickets, refund policies, and API issues.",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60",
      model: "gemini-1.5-pro",
      tools: ["CRM Database", "Jira API Finder"],
      rating: 4.6,
      installs: 2100
    }
  ];

  const handleInstall = (item: any) => {
    const isInstalled = agents.some(a => a.name === item.name);
    if (!isInstalled) {
      setAgents([...agents, {
        ...item,
        temperature: 0.7,
        max_tokens: 2048,
        context_window: 16384,
        retry_logic: { max_retries: 3, backoff: "exponential" },
        human_approval_mode: false,
        agent_type: "Marketplace Installed"
      }]);
      alert(`Successfully installed agent: ${item.name}`);
    } else {
      alert(`${item.name} is already installed in your workspace.`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">AI Agent Marketplace</h1>
        <p className="text-gray-400">Discover, clone, and publish verified agents from the public or private org registries.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {marketplaceItems.map((item, idx) => (
          <div key={idx} className="glass-panel p-5 rounded-xl border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-all">
            <div>
              <div className="flex items-center space-x-3">
                <img src={item.avatar} alt="" className="h-12 w-12 rounded-lg object-cover" />
                <div>
                  <h3 className="font-semibold text-white text-md">{item.name}</h3>
                  <span className="text-xs text-blue-400 bg-blue-950/20 px-2 py-0.5 rounded font-mono">{item.model}</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-4 line-clamp-3">{item.description}</p>
              <div className="mt-4 flex flex-wrap gap-1">
                {item.tools.map(t => (
                  <span key={t} className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-900 flex justify-between items-center text-xs">
              <span className="text-yellow-400 font-semibold">★ {item.rating} ({item.installs} installs)</span>
              <button 
                onClick={() => handleInstall(item)}
                className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-3 py-1.5 rounded-lg text-xs"
              >
                Install Agent
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 2. ORCHESTRATION VIEW
// ==========================================
export function OrchestrationView() {
  const { agents } = useStore();
  const [teamName, setTeamName] = useState('');
  const [style, setStyle] = useState('Sequential');
  const [selectedAgentIds, setSelectedAgentIds] = useState<number[]>([]);
  const [teamsList, setTeamsList] = useState<any[]>([
    { name: "DevOps Deploy Crew", style: "Sequential", agents: ["Auto-Coder Pro", "Supervisor Agent"], status: "Active" },
    { name: "Executive Finance Crew", style: "Parallel", agents: ["FinAnalyst Bot", "Supervisor Agent"], status: "Idle" }
  ]);

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName) return;
    
    const newTeam = {
      name: teamName,
      style: style,
      agents: selectedAgentIds.map(id => agents[id]?.name || "Custom Agent"),
      status: "Idle"
    };

    setTeamsList([...teamsList, newTeam]);
    setTeamName('');
    setSelectedAgentIds([]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Multi-Agent Teams & Orchestration</h1>
        <p className="text-gray-400">Establish automated collaboration guidelines, routing tasks, and shared memory gates.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-xl space-y-4 lg:col-span-1 h-fit">
          <h3 className="text-lg font-semibold text-white">Create Collaboration Crew</h3>
          <form onSubmit={handleCreateTeam} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Crew / Team Name</label>
              <input 
                type="text" 
                value={teamName}
                onChange={e => setTeamName(e.target.value)}
                placeholder="e.g. Code Review Crew"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Collaboration style</label>
                <select 
                value={style}
                onChange={e => setStyle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none"
              >
                <option value="Sequential">{"Sequential (Agent A -> Agent B)"}</option>
                <option value="Parallel">Parallel (Concurrent broadcast)</option>
                <option value="Hierarchical">Hierarchical (Supervisor-managed)</option>
                <option value="Event Driven">Event Driven (Dynamic hooks)</option>
              </select>
            </div>
            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-lg text-sm transition-all"
            >
              Initialize Team
            </button>
          </form>
        </div>

        <div className="glass-panel p-6 rounded-xl lg:col-span-2 space-y-4">
          <h3 className="text-lg font-semibold text-white">Active Collaboration Crews</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teamsList.map((t, idx) => (
              <div key={idx} className="bg-slate-950/60 p-4 border border-slate-800 rounded-lg flex flex-col justify-between hover:border-slate-700 transition-all">
                <div>
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-white text-sm">{t.name}</h4>
                    <span className="text-[10px] bg-blue-900/30 text-blue-400 px-2 py-0.5 rounded font-mono border border-blue-500/20">{t.style}</span>
                  </div>
                  <div className="mt-3 space-y-1">
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest block">Involved agents:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {t.agents.map((ag: string) => (
                        <span key={ag} className="text-xs bg-slate-900 border border-slate-800 text-gray-300 px-2 py-0.5 rounded">🤖 {ag}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-900 flex justify-between items-center text-xs">
                  <span className="text-slate-500">Status: {t.status}</span>
                  <button className="text-blue-400 hover:underline">Configure Memory</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 3. MODEL MANAGEMENT VIEW
// ==========================================
export function ModelMgmtView() {
  const models = [
    { name: "OpenAI GPT-4o", status: "Healthy", latency: "245ms", cost: "$0.005", provider: "OpenAI" },
    { name: "OpenAI GPT-5.5", status: "Degraded", latency: "820ms", cost: "$0.015", provider: "OpenAI" },
    { name: "Claude 3.5 Sonnet", status: "Healthy", latency: "190ms", cost: "$0.003", provider: "Anthropic" },
    { name: "Gemini 1.5 Pro", status: "Healthy", latency: "210ms", cost: "$0.001", provider: "Google" },
    { name: "DeepSeek V3", status: "Healthy", latency: "340ms", cost: "$0.0001", provider: "DeepSeek" },
    { name: "Meta Llama 3 70b", status: "Healthy", latency: "42ms", cost: "$0.0000", provider: "Ollama (Local)" }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Model Management Registry</h1>
          <p className="text-gray-400">Configure provider endpoints, API key vaults, load balancing, and failover options.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Model status table */}
        <div className="glass-panel p-6 rounded-xl lg:col-span-2 space-y-4">
          <h3 className="text-lg font-semibold text-white">Active LLM Providers Matrix</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-300">
              <thead className="text-xs text-gray-500 uppercase border-b border-slate-800">
                <tr>
                  <th className="py-2.5">Model Name</th>
                  <th>Provider</th>
                  <th>Status</th>
                  <th>Avg Latency</th>
                  <th>Cost / 1k Tokens</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {models.map((m, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/10">
                    <td className="py-3 font-semibold text-white">{m.name}</td>
                    <td>{m.provider}</td>
                    <td>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        m.status === 'Healthy' 
                        ? 'bg-green-900/20 text-green-400' 
                        : 'bg-yellow-900/20 text-yellow-400 animate-pulse'
                      }`}>
                        {m.status}
                      </span>
                    </td>
                    <td>{m.latency}</td>
                    <td className="font-mono">{m.cost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Load balancing & Failovers */}
        <div className="glass-panel p-6 rounded-xl space-y-4 lg:col-span-1 h-fit">
          <h3 className="text-lg font-semibold text-white">Failover Configuration</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-white block">Automatic Failover Routing</span>
                <span className="text-[10px] text-gray-500">Redirect queries if provider goes down</span>
              </div>
              <input type="checkbox" defaultChecked className="rounded border-slate-700 bg-slate-900 text-blue-500" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-white block">Intelligent Load Balancing</span>
                <span className="text-[10px] text-gray-500">Balance based on cost and latency thresholds</span>
              </div>
              <input type="checkbox" defaultChecked className="rounded border-slate-700 bg-slate-900 text-blue-500" />
            </div>
            <div className="border-t border-slate-900 pt-4">
              <label className="block text-xs text-gray-400 mb-1">Primary Failover Model Target</label>
              <select className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white">
                <option>Claude 3.5 Sonnet</option>
                <option>Gemini 1.5 Pro</option>
                <option>DeepSeek V3</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 4. PROMPT ENGINEERING STUDIO
// ==========================================
export function PromptStudioView() {
  const [promptText, setPromptText] = useState("Act as a database optimization specialist. Analyze the input query and return the index parameters.");
  const [version, setVersion] = useState("v1.4");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Prompt Engineering Studio</h1>
        <p className="text-gray-400">Build, A/B test, run evaluations, and manage version rollback systems for system prompts.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-xl lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-white">Prompt Editor</h3>
            <span className="text-xs bg-blue-900/30 text-blue-400 px-2 py-0.5 rounded font-mono border border-blue-500/20">Active Version: {version}</span>
          </div>
          <textarea 
            value={promptText}
            onChange={e => setPromptText(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-sm text-gray-200 focus:outline-none focus:border-blue-500 h-60 font-mono leading-relaxed"
          />
          <div className="flex justify-between items-center">
            <button className="bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs px-3.5 py-2 rounded-lg text-white font-medium">Save Version (Commit)</button>
            <button className="bg-blue-600 hover:bg-blue-500 text-xs px-4 py-2 rounded-lg text-white font-semibold">Test Evaluation Suite</button>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl space-y-4 lg:col-span-1 h-fit">
          <h3 className="text-lg font-semibold text-white">Version Rollback Logs</h3>
          <div className="space-y-4">
            <div className="text-xs flex flex-col space-y-1 border-l-2 border-blue-500 pl-3">
              <div className="flex justify-between text-gray-500">
                <span className="font-semibold text-slate-300">v1.4 (Active)</span>
                <span>Today</span>
              </div>
              <p className="text-gray-400 line-clamp-1">Refined database indices analyzer constraints.</p>
            </div>
            <div className="text-xs flex flex-col space-y-1 border-l-2 border-slate-700 pl-3">
              <div className="flex justify-between text-gray-500">
                <span className="font-semibold text-slate-400 hover:underline cursor-pointer">v1.3</span>
                <span>Yesterday</span>
              </div>
              <p className="text-gray-400 line-clamp-1">Initial setup of DB review rules.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 5. MONITORING CENTER
// ==========================================
export function MonitoringView() {
  const { telemetry } = useStore();
  const [logs, setLogs] = useState<string[]>([
    "INFO [2026-06-04 16:40:12] Auto-Coder dispatched task query to VectorDB index",
    "SUCCESS [2026-06-04 16:40:15] Retrieved 3 matches. Semantic scores: [0.945, 0.881, 0.762]",
    "INFO [2026-06-04 16:41:00] Master Supervisor ran telemetry system diagnostic check: status optimal",
    "WARNING [2026-06-04 16:42:20] Slow response time detected on Claude-3-5-Sonnet: 1420ms latency",
    "INFO [2026-06-04 16:43:05] Celery background worker successfully processed RAG text extraction for notion docs"
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Monitoring Center</h1>
        <p className="text-gray-400">Live logs terminal console, compute resource allocations, and latency streams.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-400">CPU Usage</span>
            <h3 className="text-2xl font-bold text-white mt-1">{telemetry.cpu}%</h3>
          </div>
          <Cpu className="h-8 w-8 text-blue-500 animate-pulse" />
        </div>
        <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-400">Memory Allocation</span>
            <h3 className="text-2xl font-bold text-white mt-1">{telemetry.memory}%</h3>
          </div>
          <Layers className="h-8 w-8 text-purple-500 animate-pulse" />
        </div>
        <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-400">System Error Rate</span>
            <h3 className="text-2xl font-bold text-white mt-1">{(telemetry.errors * 100).toFixed(2)}%</h3>
          </div>
          <ShieldAlert className="h-8 w-8 text-emerald-500" />
        </div>
      </div>

      {/* Terminal Screen Console */}
      <div className="glass-panel p-6 rounded-xl space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-md font-semibold text-white">Live System Logs Terminal</h3>
          <span className="text-[10px] text-gray-500 font-mono">Stream: active</span>
        </div>
        <div className="bg-black/90 p-4 border border-slate-900 rounded-lg font-mono text-xs text-green-400 space-y-2 h-72 overflow-y-auto">
          {logs.map((log, idx) => (
            <div key={idx}>
              <span className="text-blue-500 mr-2">[{new Date().toLocaleDateString()}]</span>
              <span className={log.includes("SUCCESS") ? "text-green-400" : log.includes("WARNING") ? "text-yellow-400" : "text-gray-300"}>
                {log}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 6. FINOPS PORTAL
// ==========================================
export function FinOpsView() {
  const departmentCosts = [
    { name: "Engineering", cost: 1240.50 },
    { name: "Support", cost: 310.20 },
    { name: "Marketing", cost: 650.45 },
    { name: "Sales", cost: 412.10 }
  ];

  const modelCosts = [
    { name: "gpt-4o", cost: 1420 },
    { name: "claude-3.5", cost: 890 },
    { name: "gemini-1.5", cost: 210 },
    { name: "deepseek", cost: 32 }
  ];

  const colors = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">FinOps & Cost Management</h1>
        <p className="text-gray-400">Track departments spend ceilings, model usage rates, and budget allocations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cost Breakdown graph */}
        <div className="glass-panel p-6 rounded-xl lg:col-span-2 space-y-4">
          <h3 className="text-lg font-semibold text-white">Cost Distribution By Department</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentCosts}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Bar dataKey="cost" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cost Optimization alerts */}
        <div className="glass-panel p-6 rounded-xl space-y-4 lg:col-span-1 h-fit">
          <h3 className="text-lg font-semibold text-white flex items-center">
            <DollarSign className="h-5 w-5 text-emerald-400 mr-1" /> Smart Optimizer Recommendations
          </h3>
          <div className="space-y-4">
            <div className="bg-slate-950/60 p-3 border border-slate-900 rounded-lg text-xs space-y-2">
              <span className="font-semibold text-emerald-400 block">Model Optimization</span>
              <p className="text-gray-400">Switch support classifiers from Claude-3-5-Sonnet to DeepSeek-V3. Estimated savings: $420.00 / month.</p>
              <button className="text-blue-400 hover:underline">Apply optimization policy</button>
            </div>
            <div className="bg-slate-950/60 p-3 border border-slate-900 rounded-lg text-xs space-y-2">
              <span className="font-semibold text-yellow-400 block">Token optimization suggestion</span>
              <p className="text-gray-400">Enable Prompt Caching on Anthropic API headers. Saves up to 50% on input tokens.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 7. GOVERNANCE VIEW
// ==========================================
export function GovernanceView() {
  const policies = [
    { name: "PII Redaction filter", type: "Regex / NER", status: "Active", action: "Redact & Log" },
    { name: "Toxicity Threshold Guard", type: "Classifier", status: "Active", action: "Block request" },
    { name: "Financial moderations", type: "Moderation API", status: "Disabled", action: "N/A" }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">AI Governance & Responsible AI</h1>
        <p className="text-gray-400">Set safety guardrails, moderate toxicity scales, and track explainability records.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-xl lg:col-span-2 space-y-4">
          <h3 className="text-lg font-semibold text-white">Safety Policy Rules</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-300">
              <thead className="text-xs text-gray-500 uppercase border-b border-slate-800">
                <tr>
                  <th className="py-2.5">Rule Name</th>
                  <th>Guardrail Classifier</th>
                  <th>Status</th>
                  <th>Mitigation Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {policies.map((p, idx) => (
                  <tr key={idx}>
                    <td className="py-3 font-semibold text-white">{p.name}</td>
                    <td>{p.type}</td>
                    <td>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        p.status === 'Active' ? 'bg-green-900/20 text-green-400' : 'bg-slate-900 text-gray-500'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td>{p.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl space-y-4 lg:col-span-1 h-fit">
          <h3 className="text-lg font-semibold text-white">Governance Risk Indicators</h3>
          <div className="bg-slate-950 p-4 border border-slate-900 rounded-lg text-center space-y-2">
            <span className="text-xs text-gray-400 uppercase tracking-widest">Global Risk Index</span>
            <h2 className="text-3xl font-extrabold text-emerald-400">LOW (12 / 100)</h2>
            <p className="text-xs text-gray-500">Security policies Redacted 34 PII entities today.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 8. COMPLIANCE VIEW
// ==========================================
export function ComplianceView() {
  const checklists = [
    { name: "GDPR Compliance Check", description: "Enforces data deletion requests and tenant DB schema storage isolation.", status: "Compliant" },
    { name: "SOC2 Compliance Check", description: "Exports automated system audit trace histories to encrypted vault logs.", status: "Undergoing Audit" },
    { name: "HIPAA Compliance Check", description: "Validates redaction filter on PII / PHI labels.", status: "Compliant" }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Enterprise Compliance Audit Center</h1>
        <p className="text-gray-400">Assess real-time compliance readiness logs for SOC2, GDPR, HIPAA, and ISO27001.</p>
      </div>

      <div className="glass-panel p-6 rounded-xl space-y-6">
        <h3 className="text-lg font-semibold text-white">Active Compliance Checklists</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {checklists.map((c, idx) => (
            <div key={idx} className="bg-slate-950/60 p-4 border border-slate-900 rounded-lg flex flex-col justify-between hover:border-slate-800 transition-all">
              <div>
                <h4 className="font-semibold text-white text-sm">{c.name}</h4>
                <p className="text-xs text-gray-400 mt-2">{c.description}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-900 flex justify-between items-center text-xs">
                <span className="text-gray-500 font-mono">Scope: Tenant 1</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  c.status === 'Compliant' ? 'bg-green-900/20 text-green-400' : 'bg-yellow-900/20 text-yellow-400 animate-pulse'
                }`}>
                  {c.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 9. USER MANAGEMENT VIEW
// ==========================================
export function UserTeamView() {
  const users = [
    { name: "Operations Admin", email: "admin@supervisor.ai", role: "Super Admin", status: "Active" },
    { name: "Lead Engineer", email: "dev-lead@supervisor.ai", role: "Team Lead", status: "Active" },
    { name: "Marketing Analyst", email: "analyst@supervisor.ai", role: "Analyst", status: "Active" }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">User & Tenant Workspace Registry</h1>
        <p className="text-gray-400">Modify organization user profiles, adjust RBAC permissions, and scale resource quotas.</p>
      </div>

      <div className="glass-panel p-6 rounded-xl space-y-4">
        <h3 className="text-lg font-semibold text-white">Organization Users</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-300">
            <thead className="text-xs text-gray-500 uppercase border-b border-slate-800">
              <tr>
                <th className="py-2.5">Name</th>
                <th>Email Address</th>
                <th>Role (RBAC)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {users.map((u, idx) => (
                <tr key={idx}>
                  <td className="py-3 font-semibold text-white">{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className="text-xs bg-slate-900 text-gray-400 border border-slate-800 px-2 py-0.5 rounded font-mono">
                      {u.role}
                    </span>
                  </td>
                  <td>
                    <span className="text-xs text-green-400 font-semibold">● {u.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 10. API GATEWAY VIEW
// ==========================================
export function ApiGatewayView() {
  const [apiKey, setApiKey] = useState('sk_super_9845f1b1c67d...');
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">API Gateway & Integrations</h1>
        <p className="text-gray-400">Generate external credentials, read API endpoint guides, and test route integrations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-xl lg:col-span-2 space-y-4">
          <h3 className="text-lg font-semibold text-white">Generate Developer Key</h3>
          <div className="bg-slate-950 p-4 border border-slate-900 rounded-lg flex items-center justify-between">
            <code className="text-xs text-blue-400 font-mono">{apiKey}</code>
            <button className="text-xs bg-slate-900 border border-slate-800 text-white px-3 py-1.5 rounded hover:border-slate-700">Copy Key</button>
          </div>

          <div className="border-t border-slate-900 pt-4 space-y-2">
            <span className="text-xs text-gray-500 uppercase tracking-widest font-mono">Endpoint Integration Curl Example</span>
            <pre className="bg-slate-950 p-3 rounded border border-slate-900 text-xs text-gray-300 overflow-x-auto leading-relaxed font-mono">
{`curl -X POST "http://127.0.0.1:8000/api/v1/workflows/1/execute" \\
  -H "Authorization: Bearer sk_super_9845f1b1c67d..." \\
  -H "Content-Type: application/json"`}
            </pre>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl space-y-4 lg:col-span-1 h-fit">
          <h3 className="text-lg font-semibold text-white">Rate Limit Rules</h3>
          <div className="space-y-2 text-xs text-gray-400">
            <div className="flex justify-between">
              <span>Max concurrent requests:</span>
              <span className="text-white font-semibold">120 / min</span>
            </div>
            <div className="flex justify-between">
              <span>Tenant quota spent:</span>
              <span className="text-white font-semibold">342 calls today</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 11. INTEGRATIONS VIEW
// ==========================================
export function IntegrationsView() {
  const integrations = [
    { name: "Slack Linker", type: "Messaging", desc: "Forwards critical security alerts and agent failover notifications to selected channels.", active: true },
    { name: "GitHub Connector", type: "DevOps", desc: "Enables code reviewing agents to search repositories and request PR revisions.", active: true },
    { name: "Salesforce Sync", type: "CRM", desc: "Synchronizes data query analyst pipelines into CRM lead pipelines.", active: false },
    { name: "Jira Task Sync", type: "DevOps", desc: "Automates developer ticket logging and backlog adjustments.", active: true }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Integrations Hub</h1>
        <p className="text-gray-400">Manage credentials and triggers for Slack, GitHub, Salesforce, and Jira bots.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {integrations.map((int, idx) => (
          <div key={idx} className="glass-panel p-5 rounded-xl border border-slate-800 flex justify-between items-start hover:border-slate-700 transition-all">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-white">{int.name}</span>
                <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-500 px-2 py-0.5 rounded font-mono">{int.type}</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed pr-6">{int.desc}</p>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              int.active ? 'bg-green-900/20 text-green-400' : 'bg-slate-900 text-gray-500'
            }`}>
              {int.active ? 'Connected' : 'Setup'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 12. SECURITY VIEW
// ==========================================
export function SecurityView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Security Center Settings</h1>
        <p className="text-gray-400">Manage authentication rules, enforce Multi-Factor (MFA) tokens, and set session restrictions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-xl space-y-4">
          <h3 className="text-md font-semibold text-white">Authentication & SSO</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <div>
                <span className="font-semibold text-white block">Multi-Factor Authentication (MFA)</span>
                <span className="text-xs text-gray-500">Enforce auth passcodes on login</span>
              </div>
              <input type="checkbox" defaultChecked className="rounded border-slate-700 bg-slate-900 text-blue-500" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <div>
                <span className="font-semibold text-white block">Single Sign-On (SSO Integration)</span>
                <span className="text-xs text-gray-500">Enable Okta / Google Workspace SSO</span>
              </div>
              <input type="checkbox" className="rounded border-slate-700 bg-slate-900 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl space-y-4">
          <h3 className="text-md font-semibold text-white">IP Access Restrictions</h3>
          <div className="space-y-2">
            <span className="text-xs text-gray-400 mb-1 block">Allowed IP Address Range</span>
            <input 
              type="text" 
              defaultValue="0.0.0.0/0 (Global Access)" 
              disabled 
              className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-gray-500 font-mono"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 13. SETTINGS VIEW
// ==========================================
export function SettingsView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Platform Settings</h1>
        <p className="text-gray-400">Adjust basic parameters and config default key folders.</p>
      </div>

      <div className="glass-panel p-6 rounded-xl max-w-xl space-y-4">
        <h3 className="text-md font-semibold text-white">Tenant Branding Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Organization Name</label>
            <input type="text" defaultValue="Supervisor Enterprise AI" className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Dashboard Default View Mode</label>
            <select className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-white focus:outline-none">
              <option>Dark Theme (Default)</option>
              <option>Light Theme</option>
            </select>
          </div>
          <button className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-4 py-2 rounded-lg">Save Settings</button>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 14. MEMORY VIEW
// ==========================================
export function MemoryView() {
  const [memoryStore, setMemoryStore] = useState([
    { key: "auth_router_patch", type: "Long-Term (Vector)", content: "User patched auth router to fix register function password hashes check.", date: "Today" },
    { key: "session_id_last", type: "Short-Term (Session)", content: "Session context window holds active conversation history logs.", date: "Today" },
    { key: "billing_limit_cap", type: "Long-Term (Vector)", content: "Supervisor warned admin that monthly spend hit 82% target threshold.", date: "Yesterday" }
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Agent Memory Viewer</h1>
        <p className="text-gray-400">Browse short-term conversation logs and retrieve index vector memory databases.</p>
      </div>

      <div className="glass-panel p-6 rounded-xl space-y-4">
        <h3 className="text-lg font-semibold text-white">Stored Memories</h3>
        <div className="space-y-3">
          {memoryStore.map((m, idx) => (
            <div key={idx} className="bg-slate-950/60 p-4 border border-slate-900 rounded-lg flex flex-col space-y-1 hover:border-slate-800 transition-all">
              <div className="flex justify-between items-center text-xs">
                <span className="text-blue-400 font-semibold font-mono">{m.key}</span>
                <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-500 px-2 py-0.5 rounded font-mono">{m.type}</span>
              </div>
              <p className="text-xs text-gray-300 mt-2 font-mono">{m.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 15. TASK REPLAY VIEW
// ==========================================
export function ReplayView() {
  const [selectedReplay, setSelectedReplay] = useState('coding-task-1');
  const codingTrace = [
    { type: "Thought", content: "Administrator requests unit test patch. Reading database models file.", time: "16:40:12" },
    { type: "Action", content: "File Reader: read 'backend/app/db/models.py'", time: "16:40:15" },
    { type: "Observation", content: "Models code loaded successfully. Found User model requires hashed string.", time: "16:40:18" },
    { type: "Thought", content: "I should replace lines 45-52 in auth.py with proper verify_password parameters.", time: "16:40:20" },
    { type: "Action", content: "File Writer: patch 'backend/app/api/auth.py'", time: "16:40:22" },
    { type: "Observation", content: "Patch written. Terminal checks succeeded with 0 compiler errors.", time: "16:40:25" },
    { type: "Output", content: "Successfully patched password checks. Unit tests passed.", time: "16:40:28" }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Agent Task Replay & Debugger</h1>
        <p className="text-gray-400">Replay historical agent loops, trace reasoning decisions, and evaluate failures.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Replay list */}
        <div className="glass-panel p-6 rounded-xl lg:col-span-1 h-fit space-y-4">
          <h3 className="text-lg font-semibold text-white">Historical Replays</h3>
          <div className="space-y-2 text-xs">
            <button 
              onClick={() => setSelectedReplay('coding-task-1')}
              className={`w-full text-left p-3 rounded-lg border transition-all ${
                selectedReplay === 'coding-task-1' 
                ? 'bg-blue-600/20 border-blue-500 text-white' 
                : 'bg-slate-900 border-slate-800 text-gray-400 hover:border-slate-700'
              }`}
            >
              <div className="font-semibold">Patch Authentication Router</div>
              <div className="text-[10px] text-gray-500 mt-1">Coding Agent • 7 steps</div>
            </button>
          </div>
        </div>

        {/* Timeline trace */}
        <div className="glass-panel p-6 rounded-xl lg:col-span-2 space-y-4">
          <h3 className="text-lg font-semibold text-white">Reasoning Timeline</h3>
          <div className="space-y-6 relative border-l border-slate-800 ml-4 pl-6 pt-2">
            {codingTrace.map((step, idx) => (
              <div key={idx} className="relative">
                {/* Node indicator dot */}
                <div className={`absolute -left-[30px] top-1 h-4 w-4 rounded-full border-2 bg-slate-950 flex items-center justify-center ${
                  step.type === 'Thought' ? 'border-purple-500' : step.type === 'Action' ? 'border-blue-500' : 'border-emerald-500'
                }`} />
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span className={`font-bold uppercase tracking-wider ${
                      step.type === 'Thought' ? 'text-purple-400' : step.type === 'Action' ? 'text-blue-400' : 'text-emerald-400'
                    }`}>{step.type}</span>
                    <span>{step.time}</span>
                  </div>
                  <p className="text-sm text-gray-200 leading-relaxed font-mono">{step.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
