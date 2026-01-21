"""
FastAPI Backend Server
Exposes agent functionality via REST API
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from agent import run_agent, planner, execute_step
import uvicorn

app = FastAPI(
    title="AI Agent Desktop Backend",
    description="Local AI agent API for desktop application",
    version="1.0.0"
)

# Enable CORS for Electron frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request/Response Models
class GoalRequest(BaseModel):
    goal: str
    max_steps: Optional[int] = 5


class PlanRequest(BaseModel):
    goal: str


class StepRequest(BaseModel):
    step: str
    context: Optional[str] = ""


# Routes
@app.get("/health")
def health():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "AI Agent Backend"
    }


@app.post("/agent/run")
def run_agent_endpoint(request: GoalRequest):
    """
    Run complete agent: plan and execute
    
    Accepts:
        - goal: The objective to accomplish
        - max_steps: Maximum steps to plan (optional)
    
    Returns:
        Complete execution log with results
    """
    try:
        result = run_agent(request.goal)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/agent/plan")
def plan_endpoint(request: PlanRequest):
    """
    Generate a plan for a goal without executing
    
    Returns:
        List of planned steps
    """
    try:
        steps = planner(request.goal)
        return {
            "goal": request.goal,
            "steps": steps,
            "step_count": len(steps)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/agent/step")
def execute_step_endpoint(request: StepRequest):
    """
    Execute a single step (useful for manual control)
    
    Returns:
        Step execution result
    """
    try:
        result = execute_step(request.step, request.context)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/models")
def get_models():
    """List available models and their purposes"""
    return {
        "planner": "mistral - Used for task planning and reasoning",
        "coder": "qwen2.5-coder - Used for code generation",
        "research": "llama3 - Used for research and analysis",
        "note": "Ensure these models are pulled with: ollama pull <model_name>"
    }


@app.get("/")
def root():
    """API documentation"""
    return {
        "service": "Desktop AI Agent Backend",
        "endpoints": {
            "POST /agent/run": "Run full agent (plan + execute)",
            "POST /agent/plan": "Generate plan only",
            "POST /agent/step": "Execute single step",
            "GET /models": "List available models",
            "GET /health": "Health check"
        },
        "docs": "/docs"
    }


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True
    )
