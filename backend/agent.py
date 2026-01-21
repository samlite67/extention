"""
Core AI Agent Module
Handles planning, task execution, and tool calling
"""

import requests
import json
from typing import List, Dict, Any

OLLAMA_URL = "http://localhost:11434/api/generate"
MODELS = {
    "planner": "mistral",
    "coder": "qwen2.5-coder",
    "research": "llama3",
    "default": "mistral"
}


def call_model(model: str, prompt: str, max_tokens: int = 500) -> str:
    """
    Call a local Ollama model
    
    Args:
        model: Model name from MODELS dict or custom
        prompt: Prompt to send to the model
        max_tokens: Max tokens to generate
    
    Returns:
        Generated response text
    """
    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": model,
                "prompt": prompt,
                "stream": False,
                "num_predict": max_tokens
            },
            timeout=120
        )
        response.raise_for_status()
        return response.json()["response"].strip()
    except Exception as e:
        return f"Error calling model: {str(e)}"


def planner(goal: str) -> List[str]:
    """
    Break down a goal into actionable steps
    
    Args:
        goal: User's main objective
    
    Returns:
        List of steps to accomplish the goal
    """
    prompt = f"""You are an AI task planner.
Break this goal into 3-5 numbered, specific, actionable steps.
Return ONLY the numbered steps, one per line.

Goal: {goal}

Steps:"""
    
    response = call_model(MODELS["planner"], prompt, max_tokens=300)
    
    # Parse steps
    steps = []
    for line in response.split("\n"):
        line = line.strip()
        if line and (line[0].isdigit() or line.startswith("-")):
            # Remove numbering
            step = line.lstrip("0123456789.-) ").strip()
            if step:
                steps.append(step)
    
    return steps if steps else [goal]


def execute_step(step: str, context: str = "") -> Dict[str, Any]:
    """
    Execute a single step by selecting appropriate model
    
    Args:
        step: The step description
        context: Previous results for context
    
    Returns:
        Dict with step result and metadata
    """
    step_lower = step.lower()
    
    # Determine which tool to use
    if any(word in step_lower for word in ["code", "write", "program", "function", "script"]):
        model = MODELS["coder"]
        tool_type = "code"
    elif any(word in step_lower for word in ["research", "find", "analyze", "explain", "summarize"]):
        model = MODELS["research"]
        tool_type = "research"
    elif any(word in step_lower for word in ["image", "picture", "photo", "draw"]):
        model = MODELS["default"]
        tool_type = "image"
    else:
        model = MODELS["default"]
        tool_type = "general"
    
    # Build prompt with context
    full_prompt = step
    if context:
        full_prompt = f"Context from previous steps:\n{context}\n\nCurrent task: {step}"
    
    result = call_model(model, full_prompt, max_tokens=800)
    
    return {
        "step": step,
        "tool_type": tool_type,
        "model_used": model,
        "result": result
    }


def run_agent(goal: str) -> Dict[str, Any]:
    """
    Main agent loop: plan and execute
    
    Args:
        goal: User's objective
    
    Returns:
        Agent execution results
    """
    execution_log = {
        "goal": goal,
        "steps": [],
        "status": "running"
    }
    
    try:
        # Step 1: Generate plan
        steps = planner(goal)
        execution_log["steps_planned"] = steps
        
        # Step 2: Execute each step
        results = []
        context = ""
        
        for i, step in enumerate(steps, 1):
            print(f"Executing step {i}/{len(steps)}: {step}")
            
            result = execute_step(step, context)
            results.append(result)
            
            # Add to context for next iteration
            context += f"\nStep {i} ({result['tool_type']}): {result['result'][:200]}..."
        
        execution_log["results"] = results
        execution_log["status"] = "completed"
        
    except Exception as e:
        execution_log["status"] = "failed"
        execution_log["error"] = str(e)
    
    return execution_log
