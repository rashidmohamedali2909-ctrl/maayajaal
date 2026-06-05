import React, { useState } from 'react';
import { useStore } from '../store';
import type { WorkflowNode, WorkflowEdge } from '../store';
import { Play, Plus, ZoomIn, ZoomOut, Move, Settings, CheckCircle2, RefreshCw } from 'lucide-react';

export default function WorkflowBuilderView() {
  const { workflows, setWorkflows } = useStore();
  const [nodes, setNodes] = useState<WorkflowNode[]>([
    { id: "1", type: "trigger", position: { x: 50, y: 150 }, data: { name: "Webhook Ingestion Trigger", details: "POST /v1/webhook" } },
    { id: "2", type: "decision", position: { x: 280, y: 150 }, data: { name: "Classification Decision", details: "Routing threshold > 0.82" } },
    { id: "3", type: "agent", position: { x: 520, y: 80 }, data: { name: "Auto-Coder Specialist", details: "Model: claude-3-5-sonnet" } },
    { id: "4", type: "agent", position: { x: 520, y: 220 }, data: { name: "Sales Assistant Agent", details: "Model: gpt-4o" } },
    { id: "5", type: "integration", position: { x: 760, y: 150 }, data: { name: "Jira Sync Export", details: "Target: engineering-backlog" } },
  ]);

  const [edges, setEdges] = useState<WorkflowEdge[]>([
    { id: "e1-2", source: "1", target: "2" },
    { id: "e2-3", source: "2", target: "3" },
    { id: "e2-4", source: "2", target: "4" },
    { id: "e3-5", source: "3", target: "5" },
    { id: "e4-5", source: "4", target: "5" },
  ]);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionTrace, setExecutionTrace] = useState<string[]>([]);
  const [zoomLevel, setZoomLevel] = useState(1);

  const handleRunTest = async () => {
    setIsExecuting(true);
    setExecutionTrace([]);
    
    const steps = [
      "1", // Webhook trigger
      "2", // Decision
      "3", // Coding agent
      "5"  // Jira Export
    ];

    for (const stepId of steps) {
      setExecutionTrace(prev => [...prev, stepId]);
      await new Promise(r => setTimeout(r, 900));
    }
    
    setIsExecuting(false);
  };

  const handleAddNode = (type: string) => {
    const id = String(nodes.length + 1);
    const names: Record<string, string> = {
      agent: "New Agent Executor",
      llm: "LLM Completion Node",
      decision: "Conditional Switch",
      integration: "Slack Integration Node",
      trigger: "API Trigger Hook"
    };
    
    const newNode: WorkflowNode = {
      id,
      type,
      position: { x: 100 + (nodes.length * 30) % 200, y: 100 + (nodes.length * 20) % 150 },
      data: { name: names[type] || "Custom Block", details: "Configure params" }
    };
    
    setNodes([...nodes, newNode]);
    
    // Add default connection from previous last node if available
    if (nodes.length > 0) {
      setEdges([...edges, { id: `e${nodes[nodes.length - 1].id}-${id}`, source: nodes[nodes.length - 1].id, target: id }]);
    }
  };

  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-140px)]">
      {/* Header controls */}
      <div className="flex justify-between items-center bg-slate-950 p-4 border border-slate-800 rounded-xl">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center">
            Visual Workflow Designer v2.0
          </h1>
          <p className="text-xs text-gray-400">Drag and link nodes to compose autonomous multi-agent pipelines.</p>
        </div>

        <div className="flex items-center space-x-2">
          <button 
            onClick={() => handleAddNode("agent")}
            className="text-xs bg-slate-900 border border-slate-700 hover:border-slate-600 text-gray-300 px-3 py-1.5 rounded-lg flex items-center space-x-1"
          >
            <Plus className="h-3 w-3" />
            <span>Add Agent Node</span>
          </button>
          <button 
            onClick={() => handleAddNode("decision")}
            className="text-xs bg-slate-900 border border-slate-700 hover:border-slate-600 text-gray-300 px-3 py-1.5 rounded-lg flex items-center space-x-1"
          >
            <Plus className="h-3 w-3" />
            <span>Add Condition Node</span>
          </button>
          
          <button 
            onClick={handleRunTest} 
            disabled={isExecuting}
            className="text-xs bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-1.5 rounded-lg flex items-center space-x-2 font-medium"
          >
            {isExecuting ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            <span>{isExecuting ? "Tracing..." : "Execute Run"}</span>
          </button>
        </div>
      </div>

      {/* Grid Canvas area */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
        <div className="lg:col-span-3 glass-panel rounded-xl relative overflow-hidden flex flex-col justify-between min-h-[400px]">
          {/* Zoom Controls */}
          <div className="absolute top-4 left-4 flex space-x-1 bg-slate-950/80 border border-slate-800 p-1.5 rounded-lg backdrop-blur z-10">
            <button onClick={() => setZoomLevel(prev => Math.min(prev + 0.1, 1.5))} className="p-1 text-gray-400 hover:text-white rounded hover:bg-slate-800"><ZoomIn className="h-3.5 w-3.5" /></button>
            <button onClick={() => setZoomLevel(prev => Math.max(prev - 0.1, 0.6))} className="p-1 text-gray-400 hover:text-white rounded hover:bg-slate-800"><ZoomOut className="h-3.5 w-3.5" /></button>
            <span className="text-[10px] text-gray-500 flex items-center px-1 font-mono">{Math.round(zoomLevel * 100)}%</span>
          </div>

          {/* SVG Canvas drawing */}
          <div className="flex-1 relative cursor-grab bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] bg-slate-950">
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top left' }}>
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 2 L 10 5 L 0 8 z" fill="#3b82f6" />
                </marker>
              </defs>
              {edges.map((edge) => {
                const sourceNode = nodes.find(n => n.id === edge.source);
                const targetNode = nodes.find(n => n.id === edge.target);
                if (!sourceNode || !targetNode) return null;
                
                // SVG coordinates calculations (center boundaries)
                const x1 = sourceNode.position.x + 80;
                const y1 = sourceNode.position.y + 30;
                const x2 = targetNode.position.x;
                const y2 = targetNode.position.y + 30;
                
                const midX = (x1 + x2) / 2;
                const pathD = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
                
                // Highlight path line on execution
                const isHighlighted = executionTrace.includes(edge.source) && executionTrace.includes(edge.target);
                
                return (
                  <path 
                    key={edge.id}
                    d={pathD}
                    fill="none"
                    stroke={isHighlighted ? "#10b981" : "#1e293b"}
                    strokeWidth={isHighlighted ? 3 : 2}
                    markerEnd="url(#arrow)"
                    className={isHighlighted ? "node-line" : ""}
                  />
                );
              })}
            </svg>

            {/* Nodes positioning */}
            <div className="absolute inset-0" style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top left' }}>
              {nodes.map((node) => {
                const isActive = selectedNodeId === node.id;
                const isTracingActive = executionTrace.includes(node.id);
                
                let typeColor = "border-slate-800 bg-slate-950 text-gray-300";
                if (node.type === "trigger") typeColor = "border-purple-500 bg-purple-950/20 text-purple-300";
                if (node.type === "decision") typeColor = "border-yellow-500 bg-yellow-950/20 text-yellow-300";
                if (node.type === "agent") typeColor = "border-blue-500 bg-blue-950/20 text-blue-300";
                if (node.type === "integration") typeColor = "border-emerald-500 bg-emerald-950/20 text-emerald-300";

                return (
                  <div
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    style={{ left: `${node.position.x}px`, top: `${node.position.y}px` }}
                    className={`absolute w-44 p-3 rounded-lg border-2 backdrop-blur cursor-pointer select-none transition-all duration-300 ${typeColor} ${
                      isActive ? "ring-2 ring-blue-500 scale-105" : ""
                    } ${
                      isTracingActive ? "ring-2 ring-emerald-500 scale-105" : ""
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold tracking-widest uppercase opacity-75">{node.type}</span>
                      {isTracingActive && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                    </div>
                    <h5 className="font-semibold text-xs mt-1 text-white truncate">{node.data.name}</h5>
                    <p className="text-[10px] text-gray-400 mt-1 truncate">{node.data.details}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar parameters editor */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-xl flex flex-col justify-between h-full min-h-[400px]">
          <div>
            <h3 className="text-md font-semibold text-white mb-4">Node Configuration</h3>
            {selectedNode ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Block ID</label>
                  <input 
                    type="text" 
                    value={selectedNode.id} 
                    disabled 
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-gray-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Node Title</label>
                  <input 
                    type="text" 
                    value={selectedNode.data.name} 
                    onChange={e => {
                      const newName = e.target.value;
                      setNodes(nodes.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, name: newName } } : n));
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Details / Parameters</label>
                  <input 
                    type="text" 
                    value={selectedNode.data.details} 
                    onChange={e => {
                      const newDetails = e.target.value;
                      setNodes(nodes.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, details: newDetails } } : n));
                    }}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic">Select an SVG node on the workflow canvas to configure its routing parameters.</p>
            )}
          </div>
          
          <div className="border-t border-slate-900 pt-4 mt-4 text-[10px] text-gray-500 space-y-2">
            <div className="flex justify-between">
              <span>Total Active Canvas Nodes:</span>
              <span>{nodes.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Linked Connections:</span>
              <span>{edges.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
