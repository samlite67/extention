# Architecture & Design Documentation

## 🧠 System Overview

Your Desktop AI Agent System is built on a **layered architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                       │
│                  (Electron Desktop UI)                      │
│  - Accepts user goals                                       │
│  - Displays results in real-time                            │
│  - Settings & configuration management                      │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP REST API
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                     AGENT LAYER                             │
│               (Python + FastAPI Backend)                    │
│  - Plans tasks into steps                                   │
│  - Routes steps to appropriate models                       │
│  - Aggregates results                                       │
└──────────────────────┬──────────────────────────────────────┘
                       │ Direct API Calls
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                     MODEL LAYER                             │
│                  (Ollama Local Runtime)                     │
│  - Mistral (Planning & Reasoning)                           │
│  - Qwen Code (Code Generation)                              │
│  - Llama 3 (Research & Analysis)                            │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 Component Breakdown

### 1️⃣ Frontend Layer (`/frontend/`)

**Technology**: Electron + HTML/CSS/JavaScript

**Files**:
- `index.html` - UI structure & form
- `styles.css` - Beautiful, responsive styling
- `renderer.js` - Handles user interactions

**Responsibilities**:
- ✅ Collect user goals
- ✅ Send requests to backend
- ✅ Display results formatted
- ✅ Manage application settings
- ✅ Show loading states

**Key Functions**:
```javascript
handlePlan()      // Call /agent/plan endpoint
handleRunAgent()  // Call /agent/run endpoint
showStatus()      // Display loading/success/error states
formatResults()   // Pretty-print agent results
```

---

### 2️⃣ Backend/Agent Layer (`/backend/`)

#### A. Core Agent (`agent.py`)

**Main Functions**:

```python
call_model(model, prompt)
  ├─ Sends prompt to local Ollama
  ├─ Waits for response
  └─ Returns generated text

planner(goal)
  ├─ Takes user goal
  ├─ Calls Mistral with planning prompt
  ├─ Parses response into steps
  └─ Returns List[str]

execute_step(step, context)
  ├─ Analyzes step keywords
  ├─ Selects appropriate model
  ├─ Calls model with full context
  └─ Returns Dict with result

run_agent(goal)
  ├─ Calls planner() to get steps
  ├─ Loops through each step
  ├─ Calls execute_step() for each
  ├─ Builds context from previous results
  └─ Returns complete execution log
```

**Model Selection Logic**:
```
Step contains "code" or "write" → Use Qwen Code
Step contains "research" or "analyze" → Use Llama 3
Step contains "image" or "picture" → Use Default
Otherwise → Use Mistral (default)
```

#### B. API Server (`main.py`)

**Technology**: FastAPI (Python web framework)

**Endpoints**:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/health` | GET | Check backend status |
| `/agent/run` | POST | Execute full agent |
| `/agent/plan` | POST | Generate plan only |
| `/agent/step` | POST | Execute single step |
| `/models` | GET | List available models |

**Request/Response Examples**:

```python
# Request to /agent/run
{
  "goal": "Write a Python function",
  "max_steps": 5
}

# Response
{
  "goal": "Write a Python function",
  "steps_planned": ["Understand requirements", "Write code", ...],
  "results": [
    {
      "step": "Understand requirements",
      "tool_type": "research",
      "model_used": "llama3",
      "result": "Python functions are..."
    },
    ...
  ],
  "status": "completed"
}
```

---

### 3️⃣ Model Layer (Ollama)

**Technology**: Ollama (Local LLM inference engine)

**Supported Models**:

| Model | Use Case | Speed | Quality |
|-------|----------|-------|---------|
| `mistral` | Planning, General | ⚡ Fast | 📊 Good |
| `neural-chat` | Conversation | ⚡ Fast | 📊 Good |
| `qwen2.5-coder` | Code Generation | 🚀 Fastest | 📊 Excellent |
| `llama3` | Research, Analysis | 🐢 Slower | 📊 Excellent |
| `dolphin-mixtral` | Complex Reasoning | 🐢 Slower | 🌟 Best |

**How Models Are Called**:
```
User Input (Goal)
       ↓
   Planner (Mistral)
       ↓
   Step 1: Model Selection
   ├─ Code? → Qwen Code
   ├─ Analysis? → Llama 3
   └─ Other? → Mistral
       ↓
   Step 2: API Call to Ollama
   POST http://localhost:11434/api/generate
   {
     "model": "mistral",
     "prompt": "...",
     "stream": false
   }
       ↓
   Step 3: Return Result
```

---

## 🔄 Data Flow Example

**User Goal**: "Create a Python web scraper"

```
1. USER TYPES GOAL
   ↓
   "Create a Python web scraper"
   
2. FRONTEND SENDS REQUEST
   ↓
   POST /agent/run
   { "goal": "Create a Python web scraper" }
   
3. BACKEND PLANS
   ↓
   Mistral receives: "Break into steps: Create a Python web scraper"
   Response: "1. Understand web scraping, 2. Write scraper code, 3. Add error handling"
   
4. BACKEND EXECUTES STEPS
   ↓
   Step 1 (Analysis): "Understand web scraping"
   → Sends to Llama 3 (analysis model)
   → Returns: "Web scraping involves HTTP requests..."
   
   Step 2 (Code): "Write scraper code"
   → Sends to Qwen Code
   → Returns: "import requests\nfrom bs4 import BeautifulSoup..."
   
   Step 3 (Enhancement): "Add error handling"
   → Sends to Qwen Code
   → Returns: "try/except blocks..."
   
5. BACKEND AGGREGATES RESULTS
   ↓
   {
     "goal": "Create a Python web scraper",
     "results": [
       { "step": 1, "result": "Web scraping involves..." },
       { "step": 2, "result": "import requests..." },
       { "step": 3, "result": "try/except..." }
     ],
     "status": "completed"
   }
   
6. FRONTEND DISPLAYS
   ↓
   Pretty-formatted results in the UI
   ✅ All 3 steps completed successfully
```

---

## 🎯 Design Principles

### 1. **Modularity**
Each component has a single responsibility:
- Frontend = UI only
- Backend = Logic only
- API = Communication only

### 2. **Extensibility**
Easy to add new features:
- Add model → Update MODELS dict in `agent.py`
- Add tool type → Add condition in `execute_step()`
- Add UI feature → Add HTML/CSS/JS in frontend

### 3. **Transparency**
Complete visibility into agent decisions:
- See which model was used for each step
- See exact prompts and responses
- See execution status in real-time

### 4. **Local-First**
No cloud dependencies:
- All models run locally
- No internet required
- Data never leaves your machine

---

## 🔧 Extension Points

### Add New Model Type

**1. Pull model in Ollama**:
```bash
ollama pull neural-chat
```

**2. Update MODELS dict** (`backend/agent.py`):
```python
MODELS = {
    "planner": "neural-chat",  # Changed from mistral
    "coder": "qwen2.5-coder",
    "research": "llama3",
}
```

**3. Restart backend**:
```bash
python backend/main.py
```

### Add New Tool Type

**In `backend/agent.py`**, modify `execute_step()`:

```python
def execute_step(step: str, context: str = "") -> Dict[str, Any]:
    step_lower = step.lower()
    
    # Add new condition
    if any(word in step_lower for word in ["database", "sql", "query"]):
        model = MODELS["coder"]  # or create new model type
        tool_type = "database"
    
    # ... rest of logic
```

### Add New UI Feature

**In `frontend/index.html`**, add HTML element:
```html
<button id="new-feature">Feature</button>
```

**In `frontend/renderer.js`**, add handler:
```javascript
document.getElementById('new-feature').addEventListener('click', async () => {
    // Call new backend endpoint
    const response = await fetch(`${CONFIG.backendUrl}/new-endpoint`);
});
```

**In `backend/main.py`**, add endpoint:
```python
@app.post("/new-endpoint")
def new_feature():
    return {"result": "Success"}
```

---

## 🚀 Future Enhancements

### Short Term (Easy)
- [ ] Save conversation history
- [ ] Multiple simultaneous agent runs
- [ ] Custom system prompts
- [ ] Model performance metrics

### Medium Term (Moderate)
- [ ] Web search integration (Tavily API free tier)
- [ ] Image generation (Stable Diffusion)
- [ ] Vector memory (FAISS or Pinecone)
- [ ] Tool calling (JSON mode)

### Long Term (Advanced)
- [ ] Multi-agent coordination
- [ ] Persistent knowledge base
- [ ] Browser automation
- [ ] Local RAG (Retrieval Augmented Generation)
- [ ] Fine-tuned models

---

## 📊 Performance Metrics

### First Run
- Model downloads: 2-5 GB
- Time: 15-30 minutes (depends on internet)

### Subsequent Runs
- Planning phase: 2-5 seconds (Mistral)
- Execution per step: 3-15 seconds (varies by model)
- Total for 3-step task: 20-45 seconds

### Optimization Tips
1. Use smaller models (Mistral < Llama3)
2. Reduce max_tokens in agent.py
3. Use GPU acceleration (if available)
4. Keep Ollama running (don't restart between tasks)

---

## 🔐 Security Considerations

### ✅ What's Secure
- All data stays local
- No API keys required
- No cloud dependencies
- No telemetry

### ⚠️ What to Watch
- Ollama server defaults to localhost only
- Frontend has access to all agent capabilities
- No authentication on backend (local use only)

### 🛡️ Recommendations for Production
- Add authentication layer
- Restrict backend to localhost only
- Add request rate limiting
- Validate all inputs
- Add audit logging

---

**Architecture designed for clarity, simplicity, and extensibility!**
