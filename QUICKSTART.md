# 🎯 Quick Reference Guide

## 📋 Fastest Start (5 minutes)

### Prerequisites Check
```bash
python3 --version   # Should be 3.8+
node --version      # Should be 14+
ollama --version    # If not installed, get it from https://ollama.com
```

### Step 1: Clone & Install (2 min)
```bash
cd /workspaces/extention

# Linux/macOS
bash setup.sh

# Windows
setup.bat
```

### Step 2: Start Ollama (Terminal 1)
```bash
ollama serve
# Keep this running in background
```

### Step 3: Run Full Stack (Terminal 2)
```bash
cd /workspaces/extention
npm run dev
```

That's it! Electron app launches automatically.

---

## 🎮 Usage Examples

### Example 1: Generate Code
```
Goal: "Write a Python function that reverses a string"

Expected output:
✓ Step 1: Understanding string reversal
✓ Step 2: Writing Python function
✓ Step 3: Adding test cases
```

### Example 2: Research Task
```
Goal: "Explain REST APIs in simple terms"

Expected output:
✓ Step 1: Define REST architecture
✓ Step 2: Explain HTTP methods
✓ Step 3: Provide code example
```

### Example 3: Multi-step Task
```
Goal: "Create a professional cover letter for a software job"

Expected output:
✓ Step 1: Analyze job requirements
✓ Step 2: Write compelling opening
✓ Step 3: Highlight relevant skills
✓ Step 4: Create strong closing
```

---

## 🔧 Manual API Testing

### Test Backend Connection
```bash
curl http://127.0.0.1:8000/health
# Should return: {"status":"healthy","service":"AI Agent Backend"}
```

### Test Planning
```bash
curl -X POST http://127.0.0.1:8000/agent/plan \
  -H "Content-Type: application/json" \
  -d '{"goal":"Write a Python function"}'
```

### Test Full Agent
```bash
curl -X POST http://127.0.0.1:8000/agent/run \
  -H "Content-Type: application/json" \
  -d '{"goal":"Create a todo app in React","max_steps":5}'
```

---

## 🆘 Common Issues & Fixes

### Issue: "Failed to connect to backend"
```
Solution:
1. Check if Python backend is running: python backend/main.py
2. Check if Ollama is running: ollama serve
3. Verify backend URL in Settings (⚙️)
```

### Issue: "Model not found"
```
Solution:
1. Check Ollama models: ollama list
2. Pull missing model: ollama pull mistral
3. Verify model name in backend/agent.py
```

### Issue: "Slow responses"
```
Solution:
1. Use faster models: neural-chat instead of llama3
2. Reduce max_steps in settings
3. Close other applications
4. Check system resources: top or Task Manager
```

### Issue: "Out of memory"
```
Solution:
1. Use smaller models (mistral < llama3)
2. Reduce max_tokens in agent.py
3. Close other programs
4. Allocate more RAM to Ollama
```

---

## 🔧 Configuration Reference

### Change Backend URL
UI → Settings (⚙️) → Change "Backend URL" → Save

### Change Default Models
Edit `/backend/agent.py`:
```python
MODELS = {
    "planner": "neural-chat",      # Change planner
    "coder": "starcoder",          # Change coder
    "research": "dolphin-mixtral", # Change research
}
```

Then pull the model:
```bash
ollama pull neural-chat
```

### Available Models
```
Recommended:
- mistral          (Fast, reliable)
- neural-chat      (Conversational)
- qwen2.5-coder   (Code generation)
- llama3           (General purpose)

Advanced:
- dolphin-mixtral  (Better reasoning)
- neural-chat-7b  (Lightweight)
```

---

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Electron Desktop UI                    │
│  ┌──────────┐     ┌──────────┐     ┌──────────┐        │
│  │  Settings│     │   Plan   │     │   Run    │        │
│  └──────────┘     └──────────┘     └──────────┘        │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP/JSON
                         ▼
┌─────────────────────────────────────────────────────────┐
│              FastAPI Backend (Python)                    │
│  ┌──────────────────────────────────────────────────┐  │
│  │  /agent/run  →  Planner  →  Executor  →  Results│  │
│  │  /agent/plan →  Planning Only                   │  │
│  │  /agent/step →  Execute Single Step             │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────┘
                         │ API Calls
                         ▼
┌─────────────────────────────────────────────────────────┐
│            Ollama (Local LLM Runtime)                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐               │
│  │ Mistral  │ │ Qwen Code│ │ Llama 3  │               │
│  └──────────┘ └──────────┘ └──────────┘               │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Next Steps

### Beginner
- Try different goals
- Experiment with models
- Read SETUP.md for details

### Intermediate
- Change system prompts in `agent.py`
- Add custom tool types
- Modify the UI in `frontend/`

### Advanced
- Implement tool calling with JSON
- Add vector memory (FAISS)
- Integrate web search
- Add image generation (Stable Diffusion)
- Create multi-agent system

---

## 📞 Support

### Logs & Debugging
```
Backend logs: Terminal where you ran `python main.py`
Frontend logs: Browser console (F12 in app)
Ollama logs: Terminal where you ran `ollama serve`
```

### Check Installation
```bash
# List installed models
ollama list

# Test model
ollama run mistral "Hello, what is 2+2?"

# Test API
python -m pip show fastapi  # Should show installed version
```

---

## 📚 Files Reference

| File | Purpose |
|------|---------|
| `backend/agent.py` | Core agent logic |
| `backend/main.py` | FastAPI server |
| `frontend/index.html` | UI layout |
| `frontend/styles.css` | UI styling |
| `frontend/renderer.js` | Frontend logic |
| `main.js` | Electron entry point |
| `package.json` | Node dependencies |
| `SETUP.md` | Full documentation |

---

**Happy building! 🚀**
