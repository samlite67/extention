# 🧠 Desktop AI Agent System

A **fully local, offline-capable** AI agent that plans and executes tasks using multiple open-source models. No API keys needed!

---

## 🎯 What It Does

1. **Accepts a goal** from you (e.g., "Create a landing page with code and images")
2. **Plans steps** using Mistral
3. **Executes each step** using specialized models:
   - **Code generation**: Qwen Code
   - **Research/Analysis**: Llama 3
   - **General tasks**: Mistral
4. **Returns complete results** with code, explanations, and analysis

---

## 📋 Quick Start (3 Steps)

### Step 1: Install Ollama & Models

**Install Ollama:**
- [https://ollama.com](https://ollama.com)

**Pull the required models:**
```bash
ollama pull mistral
ollama pull qwen2.5-coder
ollama pull llama3
```

**Start Ollama (keep running in background):**
```bash
ollama serve
```

---

### Step 2: Install Backend Dependencies

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

---

### Step 3: Run the Full Stack

**Option A: Run Separately (Recommended for Development)**

Terminal 1 - Run Backend:
```bash
cd backend
python main.py
# Server will start at http://127.0.0.1:8000
```

Terminal 2 - Run Frontend:
```bash
npm install
npm start
# Electron app will launch
```

**Option B: Run Both Together**
```bash
npm install
npm run dev
```

---

## 🗂 Project Structure

```
extention/
├── backend/                 # Python AI Agent & API
│   ├── agent.py            # Core agent logic
│   ├── main.py             # FastAPI server
│   ├── requirements.txt     # Python dependencies
│   └── __pycache__/
├── frontend/               # Electron Desktop App
│   ├── index.html          # Main UI
│   ├── styles.css          # Styling
│   ├── renderer.js         # Frontend logic
│   └── public/             # Static assets
├── main.js                 # Electron main process
├── package.json            # Node dependencies
├── README.md
└── .gitignore
```

---

## 🚀 Usage Examples

### Example 1: Generate Code
```
Goal: "Write a JavaScript function that validates email addresses"

Steps:
1. Understand email validation requirements
2. Write the JavaScript function
3. Add comments and examples
```

### Example 2: Multi-Step Task
```
Goal: "Create a professional README for a Python project"

Steps:
1. Analyze typical README structure
2. Generate project description
3. Write usage instructions
4. Create example code
```

### Example 3: Research & Analysis
```
Goal: "Explain how neural networks work in simple terms"

Steps:
1. Break down neural network concepts
2. Explain activation functions
3. Provide real-world analogies
4. Give Python implementation example
```

---

## 🔧 API Endpoints

### Health Check
```bash
GET /health
# Returns: { "status": "healthy", "service": "AI Agent Backend" }
```

### Run Full Agent
```bash
POST /agent/run
Content-Type: application/json

{
  "goal": "Your task here",
  "max_steps": 5
}
```

### Plan Only (No Execution)
```bash
POST /agent/plan
Content-Type: application/json

{
  "goal": "Your task here"
}
```

### Execute Single Step
```bash
POST /agent/step
Content-Type: application/json

{
  "step": "Do this specific task",
  "context": "Previous results for context"
}
```

### List Available Models
```bash
GET /models
```

---

## 📊 API Response Example

```json
{
  "goal": "Write a Python function",
  "steps_planned": [
    "Understand requirements",
    "Write the function",
    "Add documentation"
  ],
  "results": [
    {
      "step": "Understand requirements",
      "tool_type": "research",
      "model_used": "llama3",
      "result": "Python functions are..."
    },
    {
      "step": "Write the function",
      "tool_type": "code",
      "model_used": "qwen2.5-coder",
      "result": "def my_function(): ..."
    }
  ],
  "status": "completed"
}
```

---

## ⚙️ Configuration

### Change Backend URL (in UI)
1. Click ⚙️ Settings button (bottom right)
2. Update Backend URL
3. Click Save

### Models Configuration

Edit [backend/agent.py](backend/agent.py):

```python
MODELS = {
    "planner": "mistral",        # Task planning
    "coder": "qwen2.5-coder",    # Code generation
    "research": "llama3",         # Research & analysis
    "default": "mistral"          # Fallback model
}
```

### Switch Models

Available models on Ollama:
- `mistral` - Fast reasoning
- `neural-chat` - Conversational
- `qwen2.5-coder` - Best for code
- `llama3` - General purpose
- `dolphin-mixtral` - Advanced reasoning

To use different models:
```bash
ollama pull <model-name>
```

Then update [agent.py](backend/agent.py).

---

## 🐛 Troubleshooting

### Backend Won't Connect
```
Error: "Failed to connect to backend at http://127.0.0.1:8000"
```
**Solution:**
1. Is Python backend running? `python backend/main.py`
2. Is Ollama running? `ollama serve`
3. Check backend URL in Settings ⚙️

### Models Not Found
```
Error: "Error calling model: Connection refused"
```
**Solution:**
1. Start Ollama: `ollama serve`
2. Pull models: `ollama pull mistral`
3. Verify: `ollama list`

### Slow Response
**Solution:**
- Smaller models are faster: `neural-chat` instead of `llama3`
- Reduce max steps in Settings
- Close other applications

### Out of Memory
**Solution:**
- Use smaller models (mistral < llama3)
- Reduce `max_tokens` in [agent.py](backend/agent.py)
- Allocate more RAM to Ollama

---

## 🎨 Customization

### Add New Model
Edit [backend/agent.py](backend/agent.py):

```python
MODELS = {
    "custom": "your-model-name",
    # ...
}

def execute_step(step: str, context: str = "") -> Dict[str, Any]:
    if "your-keyword" in step.lower():
        model = MODELS["custom"]
```

### Add New Tool Type
Edit [backend/agent.py](backend/agent.py) `execute_step()` function:

```python
elif "database" in step_lower:
    model = MODELS["research"]
    tool_type = "database"
```

### Custom Prompt Engineering

Edit planner function in [backend/agent.py](backend/agent.py):

```python
def planner(goal: str) -> List[str]:
    prompt = f"""Your custom instruction here...

Goal: {goal}

Steps:"""
```

---

## 📦 Packaging as Standalone .exe (Windows)

```bash
npm run build
```

This creates a standalone installer in `dist/`.

---

## 🔐 Privacy & Security

✅ **Fully local** - No data sent to any server
✅ **Open source** - Audit the code
✅ **Free models** - No API keys
✅ **Offline capable** - Works without internet

---

## 📈 Performance Tips

1. **First run is slow** - Models download and cache
2. **Use smaller models for speed**: `neural-chat`, `mistral`
3. **Increase GPU VRAM** allocation to Ollama
4. **Batch similar tasks** - Reuses model in memory

---

## 🤝 Next Steps

You can extend this system with:

1. **Tool Calling** - Agent chooses specific tools dynamically
2. **Memory** - Persistent context between sessions
3. **Web Search** - Add research capabilities
4. **Image Generation** - Stable Diffusion integration
5. **Database** - Store results and history
6. **Multi-agent** - Agents collaborate on complex tasks

---

## 📚 Learning Resources

- [Ollama](https://ollama.com) - Local LLMs
- [Mistral Docs](https://docs.mistral.ai) - Model documentation
- [FastAPI Tutorial](https://fastapi.tiangolo.com) - API framework
- [Electron Docs](https://www.electronjs.org) - Desktop app

---

## 🐞 Report Issues

1. Check logs in backend terminal
2. Check browser console (F12)
3. Verify Ollama is running: `ollama list`
4. Ensure models are pulled

---

**Happy building! 🚀**
