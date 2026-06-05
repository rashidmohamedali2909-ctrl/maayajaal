import { useEffect, useState } from 'react';
import { useStore } from './store';
import { 
  Cpu, Activity, ShieldCheck, Terminal, Play, Users, Layers, 
  Settings, Bot, MessageSquare, Database, HardDrive, HelpCircle, Key, Lock, Network, Shield,
  ShieldAlert, DollarSign, LogOut
} from 'lucide-react';

// Import views
import DashboardView from './views/DashboardView';
import AgentBuilderView from './views/AgentBuilderView';
import WorkflowBuilderView from './views/WorkflowBuilderView';
import KnowledgeBaseView from './views/KnowledgeBaseView';
import SpeechVisionView from './views/SpeechVisionView';
import ChatView from './views/ChatView';
import AuthView from './views/AuthView';
import { 
  MarketplaceView, OrchestrationView, ModelMgmtView, PromptStudioView, 
  MonitoringView, FinOpsView, GovernanceView, ComplianceView, 
  UserTeamView, ApiGatewayView, IntegrationsView, SecurityView, 
  SettingsView, MemoryView, ReplayView 
} from './views/SecondaryViews';

export default function App() {
  const { activeTab, setTab, telemetry, updateTelemetry, user, token, logoutUser } = useStore();
  const [wsStatus, setWsStatus] = useState("Disconnected");

  // Attempt WebSockets connection. Fall back to simulation loops if server is offline.
  useEffect(() => {
    if (!token) return;

    let ws: WebSocket;
    let fallbackInterval: any;

    const connectWebSocket = () => {
      try {
        ws = new WebSocket("ws://127.0.0.1:8000/api/ws");
        
        ws.onopen = () => {
          setWsStatus("Connected");
          if (fallbackInterval) clearInterval(fallbackInterval);
        };
        
        ws.onmessage = (event) => {
          const data = JSON.parse(event.data);
          if (data.type === "telemetry") {
            updateTelemetry({
              cpu: data.cpu,
              memory: data.memory,
              health: data.health,
              latency: data.latency,
              errors: data.errors
            });
          }
        };
        
        ws.onclose = () => {
          setWsStatus("Disconnected");
          startFallbackTelemetry();
        };

        ws.onerror = () => {
          setWsStatus("Disconnected");
        };
      } catch (err) {
        setWsStatus("Disconnected");
        startFallbackTelemetry();
      }
    };

    const startFallbackTelemetry = () => {
      if (fallbackInterval) clearInterval(fallbackInterval);
      // Run local simulated updates if FastAPI is not active yet
      fallbackInterval = setInterval(() => {
        const randomCpu = parseFloat((25 + Math.random() * 15).toFixed(1));
        const randomMem = parseFloat((50 + Math.random() * 5).toFixed(1));
        const randomHealth = parseFloat((97 + Math.random() * 2).toFixed(1));
        updateTelemetry({
          cpu: randomCpu,
          memory: randomMem,
          health: randomHealth,
          latency: parseFloat((0.2 + Math.random() * 0.1).toFixed(2))
        });
      }, 3000);
    };

    connectWebSocket();

    return () => {
      if (ws) ws.close();
      if (fallbackInterval) clearInterval(fallbackInterval);
    };
  }, [updateTelemetry, token]);

  if (!token) {
    return <AuthView />;
  }

  // Sidebar list matching all required 19 navigations + 3 interactive dashboards
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Activity },
    { id: "builder", label: "Agent Builder", icon: Bot },
    { id: "marketplace", label: "Agent Marketplace", icon: Layers },
    { id: "orchestration", label: "Multi-Agent Orchestration", icon: Users },
    { id: "workflow", label: "Workflow Builder", icon: Network },
    { id: "knowledge", label: "Knowledge Base", icon: Database },
    { id: "speechvision", label: "Speech & Vision Hub", icon: HelpCircle },
    { id: "models", label: "Model Management", icon: Cpu },
    { id: "promptstudio", label: "Prompt Studio", icon: Terminal },
    { id: "monitoring", label: "Monitoring Center", icon: ShieldAlert },
    { id: "finops", label: "FinOps Portal", icon: DollarSign },
    { id: "governance", label: "AI Governance", icon: Shield },
    { id: "compliance", label: "Compliance Center", icon: ShieldCheck },
    { id: "users", label: "User Management", icon: Users },
    { id: "teams", label: "Team Management", icon: Users },
    { id: "gateway", label: "API Gateway", icon: Key },
    { id: "integrations", label: "Integrations Hub", icon: Network },
    { id: "security", label: "Security Center", icon: Lock },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const diagItems = [
    { id: "chat", label: "Live Agent Chat", icon: MessageSquare },
    { id: "memory", label: "Agent Memory Viewer", icon: HardDrive },
    { id: "replay", label: "Agent Task Replay", icon: Play }
  ];

  const renderActiveView = () => {
    switch (activeTab) {
      case "dashboard": return <DashboardView />;
      case "builder": return <AgentBuilderView />;
      case "marketplace": return <MarketplaceView />;
      case "orchestration": return <OrchestrationView />;
      case "workflow": return <WorkflowBuilderView />;
      case "knowledge": return <KnowledgeBaseView />;
      case "speechvision": return <SpeechVisionView />;
      case "models": return <ModelMgmtView />;
      case "promptstudio": return <PromptStudioView />;
      case "monitoring": return <MonitoringView />;
      case "finops": return <FinOpsView />;
      case "governance": return <GovernanceView />;
      case "compliance": return <ComplianceView />;
      case "users": return <UserTeamView />;
      case "teams": return <UserTeamView />;
      case "gateway": return <ApiGatewayView />;
      case "integrations": return <IntegrationsView />;
      case "security": return <SecurityView />;
      case "settings": return <SettingsView />;
      
      // Interactive
      case "chat": return <ChatView />;
      case "memory": return <MemoryView />;
      case "replay": return <ReplayView />;
      default: return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen bg-[#060913] text-gray-200 overflow-hidden font-sans">
      {/* LEFT SIDEBAR NAVIGATION */}
      <div className="w-64 bg-[#0a0f1d] border-r border-slate-900 flex flex-col justify-between shrink-0">
        <div className="flex flex-col min-h-0">
          <div className="p-4 flex items-center space-x-2 border-b border-slate-900">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Bot className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <span className="font-extrabold text-sm text-white tracking-wide block">AI SUPERVISOR</span>
              <span className="text-[9px] text-gray-500 font-mono uppercase tracking-widest">Enterprise console</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
            {/* Main items */}
            <div>
              <span className="text-[9px] font-bold text-gray-600 uppercase tracking-widest px-3 block mb-2">Management Console</span>
              <div className="space-y-0.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setTab(item.id)}
                      className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                        active 
                        ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                        : 'text-gray-400 hover:bg-slate-900 hover:text-white border border-transparent'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Diagnostics */}
            <div>
              <span className="text-[9px] font-bold text-gray-600 uppercase tracking-widest px-3 block mb-2">Diagnostics & Chat</span>
              <div className="space-y-0.5">
                {diagItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setTab(item.id)}
                      className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                        active 
                        ? 'bg-purple-600/10 text-purple-400 border border-purple-500/20' 
                        : 'text-gray-400 hover:bg-slate-900 hover:text-white border border-transparent'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* User Session Footer */}
        <div className="p-3 border-t border-slate-900 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 min-w-0">
            <div className="h-7 w-7 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white text-xs shrink-0">
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="truncate min-w-0">
              <span className="font-semibold text-white block truncate">{user?.email || 'user@supervisor.ai'}</span>
              <span className="text-[9px] text-gray-500 block truncate">{user?.role || 'User'}</span>
            </div>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            <div className={`h-2 w-2 rounded-full ${wsStatus === "Connected" ? "bg-green-500" : "bg-yellow-500 animate-ping"}`} />
            <button 
              onClick={logoutUser} 
              title="Sign Out"
              className="text-gray-400 hover:text-red-400 p-1 rounded transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header telemetry metrics */}
        <header className="h-14 border-b border-slate-900 bg-[#0a0f1d]/50 backdrop-blur px-6 flex justify-between items-center shrink-0">
          <div className="flex space-x-4 text-xs font-mono text-gray-400">
            <span className="flex items-center"><Cpu className="h-3.5 w-3.5 mr-1.5 text-blue-400" /> CPU: {telemetry.cpu}%</span>
            <span className="flex items-center"><Layers className="h-3.5 w-3.5 mr-1.5 text-purple-400" /> MEM: {telemetry.memory}%</span>
            <span className="flex items-center"><Activity className="h-3.5 w-3.5 mr-1.5 text-cyan-400" /> Latency: {Math.round(telemetry.latency * 1000)}ms</span>
          </div>

          <div className="flex items-center space-x-4">
            <span className="text-[10px] bg-slate-900 border border-slate-850 px-2.5 py-1 rounded text-slate-400 font-mono">
              Server API: {wsStatus === "Connected" ? "🟢 Live" : "🟡 Offline (Simulated)"}
            </span>
          </div>
        </header>

        {/* Views wrapper */}
        <main className="flex-1 overflow-y-auto p-6 min-h-0 bg-[#060913]">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}
