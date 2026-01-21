# Desktop AI Agent System

**Plan and execute tasks with local AI models. Fully offline, no API keys.**

## 🚀 Quick Start

### Prerequisites
- Ollama installed ([https://ollama.com](https://ollama.com))
- Python 3.8+
- Node.js 14+

### Setup & Run

**1. Install Ollama models** (one-time):
```bash
ollama pull mistral && ollama pull qwen2.5-coder && ollama pull llama3
```

**2. Start Ollama** (keep running):
```bash
ollama serve
```

**3. In another terminal, run the full stack**:
```bash
# Install dependencies
npm install
pip install -r backend/requirements.txt

# Run backend
cd backend && python main.py &

# Run frontend
npm start
```

---

## 📖 Full Documentation

See [SETUP.md](SETUP.md) for:
- Detailed installation steps
- API documentation
- Configuration options
- Troubleshooting guide
- Customization examples
- Performance tips

---

## 🎯 What You Can Do

Enter any goal and the agent will:
1. **Plan** steps to accomplish it
2. **Execute** each step using specialized AI models
3. **Return** complete results

**Examples:**
- "Write a Python web scraper"
- "Create a React component for a todo list"
- "Explain machine learning concepts"
- "Generate a professional resume"

---

## 🧠 Tech Stack

- **Frontend**: Electron + HTML/CSS/JS
- **Backend**: Python + FastAPI
- **AI**: Ollama (local models)
- **Models**: Mistral, Qwen Code, Llama 3

---

## ⚡ Key Features

✅ **100% Local** - No internet, no API keys
✅ **Multi-Model Agent** - Specialized models for different tasks
✅ **Free & Open** - Use any Ollama model
✅ **Cross-Platform** - Windows, macOS, Linux
✅ **Simple UI** - Clean desktop interface

---

## 📁 Project Structure

```
extention/
├── backend/          # Python API + Agent
│   ├── agent.py      # Core agent logic
│   ├── main.py       # FastAPI server
│   └── requirements.txt
├── frontend/         # Electron UI
│   ├── index.html    # Main UI
│   ├── styles.css    # Styling
│   ├── renderer.js   # Frontend logic
│   └── public/
├── main.js          # Electron entry point
├── package.json     # Node dependencies
└── SETUP.md         # Detailed guide
```

---

**Ready to build? Start with `npm install` and see [SETUP.md](SETUP.md)!**