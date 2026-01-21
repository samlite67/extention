#!/bin/bash
# Desktop AI Agent - Setup and Run Script (macOS/Linux)

set -e

echo "🧠 Desktop AI Agent - Setup"
echo "============================"

# Check prerequisites
echo "✓ Checking prerequisites..."

if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found. Please install Python 3.8+"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node.js 14+"
    exit 1
fi

if ! command -v ollama &> /dev/null; then
    echo "⚠️  Ollama not found. Install from https://ollama.com"
    exit 1
fi

echo "✓ All prerequisites installed"

# Install Python dependencies
echo ""
echo "📦 Installing Python dependencies..."
cd backend
python3 -m venv venv 2>/dev/null || true
source venv/bin/activate
pip install -r requirements.txt > /dev/null
cd ..

# Install Node dependencies
echo "📦 Installing Node dependencies..."
npm install > /dev/null

# Verify Ollama models
echo ""
echo "🤖 Checking Ollama models..."
if ! ollama list | grep -q mistral; then
    echo "⏳ Pulling mistral model (first time, may take a few minutes)..."
    ollama pull mistral
fi
if ! ollama list | grep -q qwen2.5-coder; then
    echo "⏳ Pulling qwen2.5-coder model..."
    ollama pull qwen2.5-coder
fi
if ! ollama list | grep -q llama3; then
    echo "⏳ Pulling llama3 model..."
    ollama pull llama3
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "🚀 To start the agent:"
echo "   1. Start Ollama in one terminal: ollama serve"
echo "   2. Run in another terminal: npm run dev"
echo ""
echo "📖 For more info, see SETUP.md"
