@echo off
REM Desktop AI Agent - Setup and Run Script (Windows)

echo 🧠 Desktop AI Agent - Setup
echo ============================

REM Check prerequisites
echo ✓ Checking prerequisites...

python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python not found. Please install Python 3.8+
    exit /b 1
)

node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js not found. Please install Node.js 14+
    exit /b 1
)

ollama --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Ollama not found. Install from https://ollama.com
    exit /b 1
)

echo ✓ All prerequisites installed

REM Install Python dependencies
echo.
echo 📦 Installing Python dependencies...
cd backend
python -m venv venv
call venv\Scripts\activate.bat
pip install -r requirements.txt
cd ..

REM Install Node dependencies
echo 📦 Installing Node dependencies...
npm install

REM Verify Ollama models
echo.
echo 🤖 Checking Ollama models...
ollama list | find "mistral" >nul
if errorlevel 1 (
    echo ⏳ Pulling mistral model...
    ollama pull mistral
)

ollama list | find "qwen2.5-coder" >nul
if errorlevel 1 (
    echo ⏳ Pulling qwen2.5-coder model...
    ollama pull qwen2.5-coder
)

ollama list | find "llama3" >nul
if errorlevel 1 (
    echo ⏳ Pulling llama3 model...
    ollama pull llama3
)

echo.
echo ✅ Setup complete!
echo.
echo 🚀 To start the agent:
echo    1. Start Ollama in one terminal: ollama serve
echo    2. Run in another terminal: npm run dev
echo.
echo 📖 For more info, see SETUP.md
pause
