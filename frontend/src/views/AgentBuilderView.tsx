import React, { useState } from 'react';
import { useStore } from '../store';
import type { Agent } from '../store';
import { Plus, Copy, Trash2, Edit, Check, Settings, ShieldAlert, Cpu } from 'lucide-react';

export default function AgentBuilderView() {
  const { agents, setAgents } = useStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [model, setModel] = useState('gpt-4o');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [humanApproval, setHumanApproval] = useState(false);
  const [isEditing, setIsEditing] = useState<number | null>(null);

  const availableTools = ["Web Search", "File Reader", "File Writer", "Terminal Execute", "Database Query", "Calculator", "Gmail API"];
  
  const handleToolToggle = (tool: string) => {
    setSelectedTools(prev => 
      prev.includes(tool) ? prev.filter(t => t !== tool) : [...prev, tool]
    );
  };

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const newAgent: Agent = {
      name,
      description,
      model,
      system_prompt: systemPrompt,
      tools: selectedTools,
      memory_config: { type: "sliding_window", size: 10 },
      temperature,
      max_tokens: maxTokens,
      context_window: 16384,
      retry_logic: { max_retries: 3, backoff: "exponential" },
      human_approval_mode: humanApproval,
      agent_type: "Custom Agent",
      avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60"
    };

    if (isEditing !== null) {
      // Edit mode
      setAgents(agents.map((a, idx) => idx === isEditing ? newAgent : a));
      setIsEditing(null);
    } else {
      // Create mode
      setAgents([...agents, newAgent]);
    }

    // Reset Form
    setName('');
    setDescription('');
    setSystemPrompt('');
    setSelectedTools([]);
    setTemperature(0.7);
    setHumanApproval(false);
  };

  const handleEdit = (index: number) => {
    const a = agents[index];
    setName(a.name);
    setDescription(a.description);
    setModel(a.model);
    setSystemPrompt(a.system_prompt);
    setSelectedTools(a.tools || []);
    setTemperature(a.temperature);
    setMaxTokens(a.max_tokens);
    setHumanApproval(a.human_approval_mode);
    setIsEditing(index);
  };

  const handleDelete = (index: number) => {
    setAgents(agents.filter((_, idx) => idx !== index));
  };

  const handleClone = (index: number) => {
    const a = agents[index];
    const cloned = { ...a, name: `${a.name} (Copy)` };
    setAgents([...agents, cloned]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Agent Builder Studio</h1>
        <p className="text-gray-400">Design, test, and publish custom multi-model agents with customized capabilities.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Creation Form */}
        <div className="glass-panel p-6 rounded-xl lg:col-span-1 h-fit space-y-4">
          <h3 className="text-lg font-semibold text-white">
            {isEditing !== null ? "Edit Agent Settings" : "Configure New Agent"}
          </h3>
          <form onSubmit={handleCreateAgent} className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Agent Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Code reviewer agent"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1">Description</label>
              <textarea 
                value={description} 
                onChange={e => setDescription(e.target.value)}
                placeholder="Brief summary of duties..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500 h-16"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1">Select Foundation Model</label>
              <select 
                value={model} 
                onChange={e => setModel(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="gpt-4o">OpenAI GPT-4o</option>
                <option value="gpt-5.5">OpenAI GPT-5.5 (Next-Gen)</option>
                <option value="claude-3-5-sonnet">Anthropic Claude 3.5 Sonnet</option>
                <option value="gemini-1.5-pro">Google Gemini 1.5 Pro</option>
                <option value="deepseek-v3">DeepSeek V3 (Optimization)</option>
                <option value="llama-3-70b">Meta Llama 3 70b (Local)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1">System Prompt / Instructions</label>
              <textarea 
                value={systemPrompt} 
                onChange={e => setSystemPrompt(e.target.value)}
                placeholder="Act as a senior DevOps reviewer..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500 h-24 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-2">Available Tools</label>
              <div className="flex flex-wrap gap-2">
                {availableTools.map(tool => {
                  const selected = selectedTools.includes(tool);
                  return (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => handleToolToggle(tool)}
                      className={`text-xs px-2.5 py-1.5 rounded-full border transition-all ${
                        selected 
                        ? "bg-blue-600/30 border-blue-500 text-blue-300" 
                        : "bg-slate-900 border-slate-800 text-gray-400 hover:border-slate-700"
                      }`}
                    >
                      {tool}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Temperature ({temperature})</label>
                <input 
                  type="range" 
                  min="0" 
                  max="1.2" 
                  step="0.1"
                  value={temperature} 
                  onChange={e => setTemperature(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
              <div className="flex items-center space-x-2 pt-4">
                <input 
                  type="checkbox" 
                  id="human-approval"
                  checked={humanApproval} 
                  onChange={e => setHumanApproval(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-blue-500 focus:ring-0"
                />
                <label htmlFor="human-approval" className="text-xs text-gray-400 cursor-pointer flex items-center">
                  <ShieldAlert className="h-3.5 w-3.5 mr-1 text-yellow-500" /> Human Approval
                </label>
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 rounded-lg text-sm flex items-center justify-center space-x-1 transition-all"
            >
              <Plus className="h-4 w-4" />
              <span>{isEditing !== null ? "Apply Changes" : "Create Agent"}</span>
            </button>
          </form>
        </div>

        {/* Agents Grid */}
        <div className="glass-panel p-6 rounded-xl lg:col-span-2 space-y-4">
          <h3 className="text-lg font-semibold text-white">Active Configurations</h3>
          {agents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Cpu className="h-12 w-12 text-slate-700 mb-3 animate-pulse" />
              <p className="text-gray-500 text-sm">No custom agents defined yet.</p>
              <p className="text-xs text-gray-600 mt-1">Configure parameters in the studio builder panel.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {agents.map((agent, index) => (
                <div key={index} className="glass-panel p-4 rounded-xl border border-slate-800 relative hover:border-slate-700 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-3">
                        <img src={agent.avatar} alt="" className="h-10 w-10 rounded-lg object-cover" />
                        <div>
                          <h4 className="font-semibold text-white text-sm">{agent.name}</h4>
                          <span className="text-xs text-blue-400 font-mono bg-blue-900/20 px-2 py-0.5 rounded">{agent.model}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <button onClick={() => handleEdit(index)} className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800">
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => handleClone(index)} className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800">
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => handleDelete(index)} className="p-1.5 text-slate-400 hover:text-red-400 rounded hover:bg-slate-800">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-3 line-clamp-2">{agent.description || 'No description provided.'}</p>
                    <div className="mt-3 flex flex-wrap gap-1">
                      {agent.tools && agent.tools.map(tool => (
                        <span key={tool} className="text-[10px] bg-slate-900 text-slate-400 border border-slate-800 px-2 py-0.5 rounded-full">
                          🔧 {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-3 border-t border-slate-900 flex justify-between items-center text-[10px]">
                    <span className="text-slate-500">Temp: {agent.temperature}</span>
                    {agent.human_approval_mode && (
                      <span className="text-yellow-500 font-medium flex items-center">
                        🛡️ Approval Required
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
