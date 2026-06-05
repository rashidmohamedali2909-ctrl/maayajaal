import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store';
import { Send, Mic, Paperclip, Plus, Sparkles, MessageSquare, Bot, AlertCircle } from 'lucide-react';

interface Message {
  id: number;
  sender: 'user' | 'agent' | 'collaboration';
  name: string;
  avatar?: string;
  content: string;
  timestamp: string;
  model?: string;
}

export default function ChatView() {
  const { agents } = useStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMsg, setInputMsg] = useState('');
  const [selectedAgentIds, setSelectedAgentIds] = useState<number[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Seed initial welcome messages
    setMessages([
      {
        id: 1,
        sender: 'agent',
        name: "Supervisor Assistant",
        avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60",
        content: "Hello! I am the Master Supervisor Agent. Select one or more target agents below to initiate a collaborative execution workspace.",
        timestamp: "16:44",
        model: "gpt-4o (Supervisor)"
      }
    ]);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userMsg: Message = {
      id: messages.length + 1,
      sender: 'user',
      name: "Administrator",
      content: inputMsg,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMsg('');
    setIsTyping(true);

    // Simulate multi-agent collaboration response
    setTimeout(() => {
      // 1. Log collaboration stage
      const collMsg: Message = {
        id: messages.length + 2,
        sender: 'collaboration',
        name: "System Broker",
        content: "🧠 Supervisor Agent dispatched request -> Routing subtask to Auto-Coder Pro to formulate code changes.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, collMsg]);
    }, 1200);

    setTimeout(() => {
      // 2. Final response
      const agentResponse: Message = {
        id: messages.length + 3,
        sender: 'agent',
        name: "Auto-Coder Pro",
        avatar: "https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=150&auto=format&fit=crop&q=60",
        content: "I have reviewed your request. Based on the configuration, I've verified the database model references and resolved the missing index schema. Let me know if you would like me to compile and trigger a test build.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        model: "claude-3-5-sonnet"
      };
      
      setMessages(prev => [...prev, agentResponse]);
      setIsTyping(false);
    }, 2800);
  };

  const handleAgentSelect = (id: number) => {
    setSelectedAgentIds(prev => 
      prev.includes(id) ? prev.filter(aid => aid !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-4">
      {/* Target Agent Selector */}
      <div className="bg-slate-950 p-3 border border-slate-800 rounded-xl space-y-2">
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center">
          <Sparkles className="h-3 w-3 mr-1 text-blue-400" /> Dispatch Collaboration Workspace
        </span>
        <div className="flex flex-wrap gap-2">
          {agents.length === 0 ? (
            <span className="text-xs text-gray-500 italic">No custom agents found in workspace. Defaulting to Supervisor Agent.</span>
          ) : (
            agents.map(a => {
              const active = selectedAgentIds.includes(a.id || 0);
              return (
                <button
                  key={a.id}
                  onClick={() => handleAgentSelect(a.id || 0)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all flex items-center space-x-1.5 ${
                    active 
                    ? "bg-blue-600/20 border-blue-500 text-blue-300"
                    : "bg-slate-900 border-slate-800 text-gray-400 hover:border-slate-700"
                  }`}
                >
                  <img src={a.avatar} alt="" className="h-4 w-4 rounded-full object-cover" />
                  <span>{a.name}</span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Message Screen Area */}
      <div className="flex-1 glass-panel rounded-xl p-4 overflow-y-auto min-h-0 space-y-4">
        {messages.map(msg => {
          if (msg.sender === 'collaboration') {
            return (
              <div key={msg.id} className="flex justify-center my-2">
                <span className="bg-slate-900/60 border border-slate-800 text-slate-400 font-mono text-[10px] px-3 py-1.5 rounded-lg flex items-center space-x-1.5">
                  <Bot className="h-3.5 w-3.5 text-blue-400" />
                  <span>{msg.content}</span>
                </span>
              </div>
            );
          }

          const isUser = msg.sender === 'user';
          return (
            <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex space-x-3 max-w-[80%] ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
                {!isUser && (
                  <img src={msg.avatar} alt="" className="h-8 w-8 rounded-lg object-cover flex-shrink-0 mt-1" />
                )}
                <div className="space-y-1">
                  <div className={`flex items-center space-x-2 text-xs text-gray-500 ${isUser ? 'justify-end' : ''}`}>
                    <span className="font-semibold text-slate-300">{msg.name}</span>
                    <span>{msg.timestamp}</span>
                    {msg.model && (
                      <span className="text-[9px] bg-slate-900 px-1.5 py-0.5 rounded text-blue-400 font-mono">{msg.model}</span>
                    )}
                  </div>
                  <div className={`p-3 rounded-xl text-sm leading-relaxed ${
                    isUser 
                    ? "bg-blue-600 text-white rounded-tr-none" 
                    : "bg-slate-950 border border-slate-800 text-gray-200 rounded-tl-none font-mono"
                  }`}>
                    {msg.content}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="flex space-x-3 max-w-[80%]">
              <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center">
                <Bot className="h-4 w-4 text-blue-400 animate-pulse" />
              </div>
              <div className="bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl rounded-tl-none flex space-x-1 items-center">
                <div className="h-2 w-2 bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="h-2 w-2 bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="h-2 w-2 bg-slate-600 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input panel */}
      <form onSubmit={handleSendMessage} className="flex items-center bg-slate-950 p-2 border border-slate-800 rounded-xl space-x-2">
        <button 
          type="button" 
          className="p-2 text-gray-500 hover:text-white hover:bg-slate-900 rounded-lg transition-all"
        >
          <Paperclip className="h-5 w-5" />
        </button>
        <input 
          type="text" 
          value={inputMsg}
          onChange={e => setInputMsg(e.target.value)}
          placeholder="Ask agents anything..."
          className="flex-1 bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-slate-700"
        />
        <button 
          type="button" 
          onClick={() => {
            setIsVoiceRecording(true);
            setTimeout(() => {
              setIsVoiceRecording(false);
              setInputMsg("List all failing agent tasks.");
            }, 3000);
          }}
          className={`p-2 rounded-lg transition-all ${
            isVoiceRecording 
            ? "text-red-400 bg-red-950/20 animate-pulse" 
            : "text-gray-500 hover:text-white hover:bg-slate-900"
          }`}
        >
          <Mic className="h-5 w-5" />
        </button>
        <button 
          type="submit" 
          className="bg-blue-600 hover:bg-blue-500 text-white p-2.5 rounded-lg transition-all flex items-center justify-center"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
