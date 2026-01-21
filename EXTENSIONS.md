# 🛠️ Extension Examples & Recipes

This guide shows practical examples of extending the Desktop AI Agent System.

---

## 📝 Recipe 1: Add a New AI Model

### Scenario: Switch to a smaller/faster model

**Goal**: Use `neural-chat` for planning instead of `mistral` for speed.

**Steps**:

1. **Pull the model**:
```bash
ollama pull neural-chat
```

2. **Update backend** (`backend/agent.py`):
```python
# Change this line:
MODELS = {
    "planner": "neural-chat",    # ← Changed from "mistral"
    "coder": "qwen2.5-coder",
    "research": "llama3",
    "default": "neural-chat"
}
```

3. **Restart backend**:
```bash
cd backend
python main.py
```

4. **Test it**:
```bash
curl -X POST http://127.0.0.1:8000/agent/plan \
  -H "Content-Type: application/json" \
  -d '{"goal":"Write JavaScript code"}'
```

**Result**: Planning is now 2x faster! ⚡

---

## 📝 Recipe 2: Create Custom Model for Specific Task

### Scenario: Add a specialized model for "math problems"

**Steps**:

1. **Find math-specialized model**:
```bash
ollama pull dolphin-mixtral
```

2. **Add to models dict** (`backend/agent.py`):
```python
MODELS = {
    "planner": "mistral",
    "coder": "qwen2.5-coder",
    "research": "llama3",
    "math": "dolphin-mixtral",    # ← New model
    "default": "mistral"
}
```

3. **Add detection logic** (`backend/agent.py`):
```python
def execute_step(step: str, context: str = "") -> Dict[str, Any]:
    step_lower = step.lower()
    
    # Add new condition BEFORE other checks
    if any(word in step_lower for word in ["math", "calculate", "equation", "solve"]):
        model = MODELS["math"]
        tool_type = "math"
    elif any(word in step_lower for word in ["code", "write", "program"]):
        model = MODELS["coder"]
        tool_type = "code"
    # ... rest of logic
```

4. **Test it**:
```bash
# In the Electron app UI:
Goal: "Solve this equation: 2x + 5 = 15"
# It will now use dolphin-mixtral for better accuracy!
```

---

## 📝 Recipe 3: Custom System Prompts

### Scenario: Make the planner more concise

**File**: `backend/agent.py`

**Current planner prompt**:
```python
def planner(goal: str) -> List[str]:
    prompt = f"""You are an AI task planner.
Break this goal into 3-5 numbered, specific, actionable steps.
Return ONLY the numbered steps, one per line.

Goal: {goal}

Steps:"""
```

**Customized for brevity**:
```python
def planner(goal: str) -> List[str]:
    prompt = f"""You are a concise task planner.
Break this goal into 2-3 SHORT steps only.
Each step should be one sentence.
Return ONLY steps, numbered.

Goal: {goal}

Steps:"""
```

**Impact**: Generates 2-3 steps instead of 5, faster execution ⚡

---

## 📝 Recipe 4: Add Tool Selection by Keywords

### Scenario: Detect when user wants a presentation/visual guide

**File**: `backend/agent.py`

**Add to `execute_step()` function**:

```python
def execute_step(step: str, context: str = "") -> Dict[str, Any]:
    step_lower = step.lower()
    
    # ... existing conditions ...
    
    # NEW: Add detection for "guide" or "tutorial"
    elif any(word in step_lower for word in ["guide", "tutorial", "how-to", "walkthrough"]):
        model = MODELS["research"]  # Good at explanations
        tool_type = "guide"
        # Add special instruction
        prompt_suffix = "\n\nFormat as a step-by-step guide with clear sections."
    
    # ... rest of logic
    full_prompt = step + prompt_suffix if 'prompt_suffix' in locals() else step
```

**Usage**:
```
Goal: "Create a guide on how to learn Python"
→ Agent detects "guide"
→ Uses llama3 (research model)
→ Returns formatted step-by-step guide
```

---

## 📝 Recipe 5: Add Context Carryover

### Scenario: Current step uses results from previous steps

**Current**: Each step gets the summary of previous steps.

**Enhanced**: Each step gets structured context.

**File**: `backend/agent.py`

**Current code**:
```python
context = ""
for i, step in enumerate(steps, 1):
    result = execute_step(step, context)
    context += f"\nStep {i}: {result['result'][:200]}..."
```

**Enhanced with better context**:
```python
execution_history = []
for i, step in enumerate(steps, 1):
    # Build rich context
    context = "Previous results:\n"
    for prev in execution_history:
        context += f"- {prev['step']}: {prev['result'][:150]}...\n"
    
    result = execute_step(step, context)
    execution_history.append(result)
    
    # Also save to file for debugging
    with open(f'step_{i}_result.txt', 'w') as f:
        f.write(result['result'])
```

**Benefit**: Later steps have full context from earlier steps ✅

---

## 📝 Recipe 6: Add Error Handling & Retries

### Scenario: If a step fails, retry with different model

**File**: `backend/agent.py`

**Current**:
```python
result = execute_step(step, context)
```

**With retry logic**:
```python
def execute_step_with_retry(step: str, context: str = "", max_retries: int = 2):
    """Execute step with automatic retry on failure"""
    for attempt in range(max_retries):
        try:
            result = execute_step(step, context)
            if len(result['result']) > 10:  # Valid result
                return result
        except Exception as e:
            print(f"Attempt {attempt + 1} failed: {e}")
            if attempt < max_retries - 1:
                # Try with simpler prompt on retry
                step = f"Simplified: {step}"
    
    # If all retries failed
    return {
        "step": step,
        "tool_type": "error",
        "result": "Failed after retries"
    }

# Use it:
result = execute_step_with_retry(step, context)
```

---

## 📝 Recipe 7: Add Persistent History

### Scenario: Save all agent runs to a JSON file

**File**: `backend/main.py`

**Add history saving**:
```python
import json
from datetime import datetime
from pathlib import Path

HISTORY_FILE = Path("agent_history.json")

def save_execution_to_history(execution_log):
    """Append execution to history file"""
    history = []
    
    if HISTORY_FILE.exists():
        with open(HISTORY_FILE, 'r') as f:
            history = json.load(f)
    
    # Add timestamp and execution ID
    execution_log['timestamp'] = datetime.now().isoformat()
    execution_log['id'] = len(history) + 1
    
    history.append(execution_log)
    
    with open(HISTORY_FILE, 'w') as f:
        json.dump(history, f, indent=2)

# In /agent/run endpoint:
@app.post("/agent/run")
def run_agent_endpoint(request: GoalRequest):
    result = run_agent(request.goal)
    save_execution_to_history(result)  # ← Add this line
    return result

# Add endpoint to retrieve history:
@app.get("/history")
def get_history(limit: int = 10):
    if not HISTORY_FILE.exists():
        return {"history": []}
    
    with open(HISTORY_FILE, 'r') as f:
        all_history = json.load(f)
    
    return {"history": all_history[-limit:]}
```

**Usage**:
```bash
# Get last 5 runs
curl http://127.0.0.1:8000/history?limit=5
```

---

## 📝 Recipe 8: Add Streaming Responses

### Scenario: Show results in real-time as they arrive

**File**: `frontend/renderer.js`

**Add streaming handler**:
```javascript
async function handleRunAgentStreaming() {
    const goal = goalInput.value.trim();
    
    showStatus('🚀 Running agent...', 'loading');
    planBtn.disabled = true;
    runBtn.disabled = true;
    
    try {
        const response = await fetch(`${CONFIG.backendUrl}/agent/run-stream`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ goal })
        });
        
        const reader = response.body.getReader();
        let resultText = '';
        
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = new TextDecoder().decode(value);
            resultText += chunk;
            output.innerHTML = resultText;  // Update in real-time
            output.scrollTop = output.scrollHeight;  // Auto-scroll
        }
        
        showStatus('✅ Complete!', 'success');
    } catch (error) {
        showStatus(`Error: ${error.message}`, 'error');
    } finally {
        planBtn.disabled = false;
        runBtn.disabled = false;
    }
}
```

---

## 📝 Recipe 9: Add Specialized Prompts

### Scenario: Create different agent "personalities"

**File**: `backend/agent.py`

**Add personality system**:
```python
PERSONALITIES = {
    "expert": """You are an expert in your field. 
Provide detailed, technical explanations.""",
    
    "beginner": """You are teaching a beginner.
Use simple language and provide examples.""",
    
    "developer": """You are an experienced developer.
Focus on code quality and best practices.""",
    
    "creative": """You are a creative thinker.
Propose innovative and unique solutions."""
}

def run_agent_with_personality(goal: str, personality: str = "expert"):
    prompt_prefix = PERSONALITIES.get(personality, PERSONALITIES["expert"])
    
    # Use prefix in planner and steps
    ...
```

**Usage in UI** - Add dropdown:
```html
<select id="personality">
    <option value="expert">Expert Mode</option>
    <option value="beginner">Beginner Mode</option>
    <option value="developer">Developer Mode</option>
    <option value="creative">Creative Mode</option>
</select>
```

---

## 📝 Recipe 10: Add Cost/Token Tracking

### Scenario: Track which models are used most

**File**: `backend/agent.py`

**Add tracking**:
```python
USAGE_STATS = {
    "mistral": 0,
    "qwen2.5-coder": 0,
    "llama3": 0
}

def track_model_usage(model: str):
    """Track model usage"""
    USAGE_STATS[model] = USAGE_STATS.get(model, 0) + 1

def execute_step(step: str, context: str = ""):
    # ... existing code ...
    result = call_model(model, full_prompt)
    track_model_usage(model)  # ← Add tracking
    
    return result

# Add stats endpoint:
@app.get("/stats")
def get_stats():
    return {
        "usage": USAGE_STATS,
        "total_calls": sum(USAGE_STATS.values())
    }
```

**Usage**:
```bash
curl http://127.0.0.1:8000/stats
# Returns: {"usage": {"mistral": 5, "qwen2.5-coder": 3, "llama3": 2}, "total_calls": 10}
```

---

## 🎯 Combination Example: Advanced Setup

**Create a production-ready agent with all features**:

```python
# backend/advanced_agent.py

from typing import Optional, List, Dict
import json
from datetime import datetime

class AdvancedAgent:
    def __init__(self):
        self.history = []
        self.stats = {}
        self.personality = "expert"
        self.retry_count = 2
    
    def set_personality(self, personality: str):
        self.personality = personality
    
    def run(self, goal: str, save_history: bool = True) -> Dict:
        # Plan
        steps = self.plan(goal)
        
        # Execute with retry and context
        results = []
        context = ""
        
        for i, step in enumerate(steps):
            result = self.execute_with_retry(step, context, self.retry_count)
            results.append(result)
            context += f"\nStep {i}: {result['result'][:200]}"
        
        # Aggregate
        execution = {
            "goal": goal,
            "personality": self.personality,
            "steps": steps,
            "results": results,
            "timestamp": datetime.now().isoformat()
        }
        
        # Save
        if save_history:
            self.history.append(execution)
            self.save_history()
        
        # Track stats
        self.update_stats(results)
        
        return execution
    
    def save_history(self):
        with open("advanced_history.json", "w") as f:
            json.dump(self.history, f, indent=2)
    
    def update_stats(self, results):
        for result in results:
            model = result['model_used']
            self.stats[model] = self.stats.get(model, 0) + 1
```

---

## 🚀 Recommended Extension Order

**If you're looking to level up, do these in order**:

1. ✅ **Try different models** - Recipe 1
2. ✅ **Custom prompts** - Recipe 3
3. ✅ **Error handling** - Recipe 6
4. ✅ **History saving** - Recipe 7
5. ✅ **Specialized tools** - Recipe 4
6. ✅ **Personalities** - Recipe 9
7. ✅ **Streaming** - Recipe 8 (for UI feedback)
8. ✅ **Stats tracking** - Recipe 10
9. ✅ **Production setup** - Combination

---

**Happy extending! 🚀**
