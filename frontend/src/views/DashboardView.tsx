import React, { useEffect, useState } from 'react';
import { useStore } from '../store';
import { 
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend, LineChart, Line
} from 'recharts';
import { 
  Cpu, Activity, ShieldCheck, DollarSign, Terminal, 
  Play, Users, Layers, AlertTriangle, Zap, Server
} from 'lucide-react';

export default function DashboardView() {
  const { telemetry, setTab } = useStore();
  const [metricsHistory, setMetricsHistory] = useState<any[]>([]);
  const [liveActivities, setLiveActivities] = useState<any[]>([]);

  useEffect(() => {
    // Generate initial baseline chart history
    const history = [];
    for (let i = 10; i >= 0; i--) {
      history.append ? null : history.push({
        time: `${i}h ago`,
        requests: Math.floor(Math.random() * 400) + 200,
        cost: parseFloat((Math.random() * 5 + 2).toFixed(2)),
        tokens: Math.floor(Math.random() * 150000) + 80000,
        latency: Math.floor(Math.random() * 300) + 150,
      });
    }
    setMetricsHistory(history);

    // Initial simulated dashboard logs
    setLiveActivities([
      { id: 1, type: "info", time: "Just now", msg: "Master Supervisor scanned Llama-3-70b node: Status HEALTHY." },
      { id: 2, type: "success", time: "2 mins ago", msg: "[Auto-Heal] Recovered coding node failover trigger by routing to Claude-3.5." },
      { id: 3, type: "warning", time: "5 mins ago", msg: "API Gateway detected high traffic spike on OpenAI endpoint: Rate limit at 82%." },
      { id: 4, type: "info", time: "12 mins ago", msg: "Web crawler completed document extraction for PDF: 'soc2_compliance_v2.pdf'." }
    ]);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">AI Supervisor Operations Center</h1>
          <p className="text-gray-400">Real-time multi-agent telemetry and compliance governance dashboard.</p>
        </div>
        <div className="flex items-center space-x-2 bg-blue-900/30 border border-blue-500/20 px-4 py-2 rounded-lg backdrop-blur">
          <Activity className="h-4 w-4 text-blue-400 animate-pulse" />
          <span className="text-sm font-medium text-blue-300">System Health: {telemetry.health}%</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1 */}
        <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-400">Active Agents / Teams</span>
            <h3 className="text-2xl font-bold text-white mt-1">12 / 4</h3>
            <span className="text-xs text-green-400 flex items-center mt-1">
              <Zap className="h-3 w-3 mr-1" /> All run stages active
            </span>
          </div>
          <div className="bg-blue-500/10 p-3 rounded-lg border border-blue-500/20">
            <Users className="h-6 w-6 text-blue-400" />
          </div>
        </div>

        {/* Card 2 */}
        <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-400">API Requests Today</span>
            <h3 className="text-2xl font-bold text-white mt-1">184,231</h3>
            <span className="text-xs text-blue-400 flex items-center mt-1">
              Avg latency: {Math.round(telemetry.latency * 1000)}ms
            </span>
          </div>
          <div className="bg-cyan-500/10 p-3 rounded-lg border border-cyan-500/20">
            <Server className="h-6 w-6 text-cyan-400" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-400">Tokens Today / Monthly</span>
            <h3 className="text-2xl font-bold text-white mt-1">8.4M / 142M</h3>
            <span className="text-xs text-purple-400 flex items-center mt-1">
              Cache hit rate: 64%
            </span>
          </div>
          <div className="bg-purple-500/10 p-3 rounded-lg border border-purple-500/20">
            <Layers className="h-6 w-6 text-purple-400" />
          </div>
        </div>

        {/* Card 4 */}
        <div className="glass-panel p-6 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-400">Total Budget Spent</span>
            <h3 className="text-2xl font-bold text-white mt-1">$34.12</h3>
            <span className="text-xs text-yellow-400 flex items-center mt-1">
              Forecast: $1,280 / $5k limit
            </span>
          </div>
          <div className="bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20">
            <DollarSign className="h-6 w-6 text-emerald-400" />
          </div>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-xl lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-white">Agent Traffic & Requests Trend</h3>
            <span className="text-xs text-gray-400">Updated: Real-time</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metricsHistory}>
                <defs>
                  <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Area type="monotone" dataKey="requests" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRequests)" name="API Requests" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Logs / Activity */}
        <div className="glass-panel p-6 rounded-xl flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Terminal className="h-4 w-4 mr-2 text-cyan-400" /> Autonomous Logs
            </h3>
            <div className="space-y-4 max-h-60 overflow-y-auto pr-1">
              {liveActivities.map((act) => (
                <div key={act.id} className="text-xs flex flex-col space-y-1 border-l-2 border-slate-700 pl-3">
                  <div className="flex justify-between text-gray-500">
                    <span className="font-semibold text-slate-300">
                      {act.type === 'success' ? '🟢 Recovery' : act.type === 'warning' ? '🟡 Alert' : '🔵 Info'}
                    </span>
                    <span>{act.time}</span>
                  </div>
                  <p className="text-gray-300">{act.msg}</p>
                </div>
              ))}
            </div>
          </div>
          <button 
            onClick={() => setTab("chat")}
            className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-2 rounded-lg flex items-center justify-center space-x-2 text-sm transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20"
          >
            <Play className="h-4 w-4" />
            <span>Open Chat Console</span>
          </button>
        </div>
      </div>

      {/* Cost & Telemetry Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-xl space-y-4">
          <h3 className="text-lg font-semibold text-white">Daily Cost Accumulation</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metricsHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Line type="monotone" dataKey="cost" stroke="#10b981" strokeWidth={2} name="Cost ($)" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-xl space-y-4">
          <h3 className="text-lg font-semibold text-white">Avg Latency & Resource Utilization</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metricsHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)' }} />
                <Bar dataKey="latency" fill="#8884d8" name="Latency (ms)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
