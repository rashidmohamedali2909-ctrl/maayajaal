import random
import time
from typing import Dict, Any

# Mock pricing database (USD per 1k input/output tokens)
MODEL_PRICING = {
    "gpt-4o": {"input": 0.005, "output": 0.015, "provider": "OpenAI"},
    "gpt-5.5": {"input": 0.015, "output": 0.045, "provider": "OpenAI"},
    "claude-3-5-sonnet": {"input": 0.003, "output": 0.015, "provider": "Anthropic"},
    "gemini-1.5-pro": {"input": 0.00125, "output": 0.00375, "provider": "Google"},
    "deepseek-v3": {"input": 0.00014, "output": 0.00028, "provider": "DeepSeek"},
    "llama-3-70b": {"input": 0.0005, "output": 0.0008, "provider": "Meta (Ollama)"},
    "grok-2": {"input": 0.002, "output": 0.010, "provider": "xAI"},
    "mistral-large": {"input": 0.004, "output": 0.012, "provider": "Mistral"}
}

# Live model statuses
MODEL_STATUS = {
    "gpt-4o": "Healthy",
    "gpt-5.5": "Degraded",
    "claude-3-5-sonnet": "Healthy",
    "gemini-1.5-pro": "Healthy",
    "deepseek-v3": "Healthy",
    "llama-3-70b": "Healthy",
    "grok-2": "Healthy",
    "mistral-large": "Healthy"
}

class LLMRouter:
    @staticmethod
    def get_model_info() -> Dict[str, Any]:
        return {
            model: {
                "pricing": MODEL_PRICING[model],
                "status": MODEL_STATUS[model],
                "latency_avg": round(random.uniform(0.3, 1.8), 2)
            }
            for model in MODEL_PRICING
        }

    @staticmethod
    def run_inference(model: str, prompt: str, system_prompt: str = "") -> Dict[str, Any]:
        start_time = time.time()
        
        # Check health and perform automatic failover
        status = MODEL_STATUS.get(model, "Healthy")
        original_model = model
        failed_over = False
        
        if status == "Offline" or (status == "Degraded" and random.random() < 0.3):
            # Failover to Claude or Llama depending on what's available
            failed_over = True
            model = "claude-3-5-sonnet" if original_model != "claude-3-5-sonnet" else "gemini-1.5-pro"
            status = "Healthy"
        
        # Simulate thinking & response generation based on length
        time.sleep(random.uniform(0.4, 1.2))
        
        input_tokens = len(prompt.split()) + len(system_prompt.split()) + random.randint(10, 50)
        output_tokens = random.randint(50, 450)
        
        pricing = MODEL_PRICING.get(model, MODEL_PRICING["gpt-4o"])
        input_cost = (input_tokens / 1000) * pricing["input"]
        output_cost = (output_tokens / 1000) * pricing["output"]
        total_cost = input_cost + output_cost
        
        latency = time.time() - start_time
        
        # Simulated responses reflecting model characteristics
        responses = [
            f"Here is the structured analysis of the request from a {model} perspective: 1. Processing inputs. 2. Resolving tasks. 3. Confirming outputs.",
            f"Regarding the task: '{prompt[:40]}...'. I have successfully processed this and configured the next operational steps.",
            f"Response from {model}: Execution of system-level orchestration complete. All dependencies verified."
        ]
        
        return {
            "response": random.choice(responses),
            "model_used": model,
            "original_model": original_model,
            "failed_over": failed_over,
            "input_tokens": input_tokens,
            "output_tokens": output_tokens,
            "latency": round(latency, 3),
            "cost": round(total_cost, 6),
            "provider": pricing["provider"]
        }

llm_router = LLMRouter()
