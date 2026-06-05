import { create } from 'zustand';

export interface Agent {
  id?: number;
  name: string;
  description: string;
  avatar: string;
  model: string;
  system_prompt: string;
  tools: string[];
  memory_config: Record<string, any>;
  temperature: number;
  max_tokens: number;
  context_window: number;
  retry_logic: Record<string, any>;
  human_approval_mode: boolean;
  agent_type: string;
  rating?: number;
  installs?: number;
}

export interface WorkflowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: { name: string; details?: string };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
}

export interface Workflow {
  id?: number;
  name: string;
  description: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  status: string;
}

interface Telemetry {
  cpu: number;
  memory: number;
  health: number;
  latency: number;
  errors: number;
}

interface StoreState {
  activeTab: string;
  user: any | null;
  token: string | null;
  agents: Agent[];
  workflows: Workflow[];
  telemetry: Telemetry;
  selectedReplayId: string | null;
  setTab: (tab: string) => void;
  loginUser: (user: any, token: string) => void;
  logoutUser: () => void;
  setAgents: (agents: Agent[]) => void;
  setWorkflows: (workflows: Workflow[]) => void;
  updateTelemetry: (telemetry: Partial<Telemetry>) => void;
  setSelectedReplayId: (id: string | null) => void;
}

// Load initial user and token from localStorage if available
const storedUserJson = typeof window !== 'undefined' ? localStorage.getItem("user") : null;
const storedToken = typeof window !== 'undefined' ? localStorage.getItem("token") : null;

const initialUser = storedUserJson ? JSON.parse(storedUserJson) : null;
const initialToken = storedToken || null;

export const useStore = create<StoreState>((set) => ({
  activeTab: "dashboard",
  user: initialUser,
  token: initialToken,
  agents: [],
  workflows: [],
  telemetry: {
    cpu: 28.5,
    memory: 52.1,
    health: 98.4,
    latency: 0.28,
    errors: 0.12
  },
  selectedReplayId: null,
  setTab: (tab) => set({ activeTab: tab }),
  loginUser: (user, token) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", token);
    }
    set({ user, token });
  },
  logoutUser: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    }
    set({ user: null, token: null });
  },
  setAgents: (agents) => set({ agents }),
  setWorkflows: (workflows) => set({ workflows }),
  updateTelemetry: (telemetry) => set((state) => ({ telemetry: { ...state.telemetry, ...telemetry } })),
  setSelectedReplayId: (id) => set({ selectedReplayId: id })
}));
