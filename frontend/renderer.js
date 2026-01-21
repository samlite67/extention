/**
 * Renderer Process for Electron App
 * Handles UI interactions and API calls
 */

// Configuration
const CONFIG = {
    backendUrl: localStorage.getItem('backendUrl') || 'http://127.0.0.1:8000',
    maxSteps: parseInt(localStorage.getItem('maxSteps') || '5')
};

// DOM Elements
const goalInput = document.getElementById('goal-input');
const planBtn = document.getElementById('plan-btn');
const runBtn = document.getElementById('run-btn');
const output = document.getElementById('output');
const status = document.getElementById('status');
const settingsToggle = document.getElementById('settings-toggle');
const settingsModal = document.getElementById('settings-modal');
const backendUrlInput = document.getElementById('backend-url');
const maxStepsInput = document.getElementById('max-steps');
const saveSettingsBtn = document.getElementById('save-settings');
const closeSettingsBtn = document.getElementById('close-settings');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    backendUrlInput.value = CONFIG.backendUrl;
    maxStepsInput.value = CONFIG.maxSteps;
    
    planBtn.addEventListener('click', handlePlan);
    runBtn.addEventListener('click', handleRunAgent);
    settingsToggle.addEventListener('click', openSettings);
    closeSettingsBtn.addEventListener('click', closeSettings);
    saveSettingsBtn.addEventListener('click', saveSettings);
    
    // Load settings from localStorage
    goalInput.focus();
});

/**
 * Show status message
 */
function showStatus(message, type = 'loading') {
    status.textContent = '';
    status.className = `status ${type}`;
    
    if (type === 'loading') {
        const spinner = document.createElement('span');
        spinner.className = 'spinner';
        status.appendChild(spinner);
    }
    
    const text = document.createElement('span');
    text.textContent = message;
    status.appendChild(text);
}

/**
 * Clear status message
 */
function clearStatus() {
    status.className = 'status hidden';
}

/**
 * Format output results
 */
function formatResults(data) {
    let html = '';
    
    if (data.status === 'failed') {
        return `❌ Agent Failed: ${data.error}`;
    }
    
    // Goal
    html += `<div class="step-header">🎯 Goal</div>`;
    html += `<div class="step-content">${escapeHtml(data.goal)}</div>\n\n`;
    
    // Steps
    if (data.steps_planned) {
        html += `<div class="step-header">📋 Planned Steps (${data.steps_planned.length})</div>`;
        data.steps_planned.forEach((step, i) => {
            html += `<div class="step-content">${i + 1}. ${escapeHtml(step)}</div>\n`;
        });
        html += '\n';
    }
    
    // Results
    if (data.results) {
        html += `<div class="step-header">📊 Execution Results</div>\n`;
        data.results.forEach((result, i) => {
            html += `<div class="result-item">`;
            html += `<div class="step-header">Step ${i + 1}: ${escapeHtml(result.step)}<span class="step-type">${result.tool_type}</span></div>`;
            html += `<div style="font-size: 11px; color: #999; margin-bottom: 5px;">Model: ${result.model_used}</div>`;
            html += `<div class="step-content">${escapeHtml(result.result)}</div>`;
            html += `</div>\n`;
        });
    }
    
    // Status
    html += `\n✅ Agent Status: ${data.status.toUpperCase()}`;
    
    return html;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Handle Plan button
 */
async function handlePlan() {
    const goal = goalInput.value.trim();
    
    if (!goal) {
        showStatus('Please enter a goal', 'error');
        return;
    }
    
    showStatus('Planning steps...', 'loading');
    planBtn.disabled = true;
    runBtn.disabled = true;
    
    try {
        const response = await fetch(`${CONFIG.backendUrl}/agent/plan`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ goal })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        // Format output
        let html = `<div class="step-header">🎯 Goal</div>`;
        html += `<div class="step-content">${escapeHtml(data.goal)}</div>\n\n`;
        html += `<div class="step-header">📋 Planned Steps (${data.step_count})</div>`;
        data.steps.forEach((step, i) => {
            html += `<div class="step-content">${i + 1}. ${escapeHtml(step)}</div>\n`;
        });
        
        output.innerHTML = html;
        showStatus('✅ Planning complete!', 'success');
        
    } catch (error) {
        showStatus(`Error: ${error.message}`, 'error');
        output.innerHTML = `<p class="error">Failed to connect to backend at ${CONFIG.backendUrl}</p>`;
    } finally {
        planBtn.disabled = false;
        runBtn.disabled = false;
    }
}

/**
 * Handle Run Full Agent button
 */
async function handleRunAgent() {
    const goal = goalInput.value.trim();
    
    if (!goal) {
        showStatus('Please enter a goal', 'error');
        return;
    }
    
    showStatus('🚀 Running agent...', 'loading');
    planBtn.disabled = true;
    runBtn.disabled = true;
    
    try {
        const response = await fetch(`${CONFIG.backendUrl}/agent/run`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                goal,
                max_steps: CONFIG.maxSteps
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        const html = formatResults(data);
        output.innerHTML = html;
        
        showStatus('✅ Agent execution complete!', 'success');
        
    } catch (error) {
        showStatus(`Error: ${error.message}`, 'error');
        output.innerHTML = `
            <p style="color: #d32f2f; font-weight: bold;">❌ Failed to connect to backend</p>
            <p>Make sure:</p>
            <p>1. Python backend is running: <code>python backend/main.py</code></p>
            <p>2. Ollama is running: <code>ollama serve</code></p>
            <p>3. Backend URL is correct: ${CONFIG.backendUrl}</p>
        `;
    } finally {
        planBtn.disabled = false;
        runBtn.disabled = false;
    }
}

/**
 * Settings handlers
 */
function openSettings() {
    settingsModal.classList.remove('hidden');
}

function closeSettings() {
    settingsModal.classList.add('hidden');
}

function saveSettings() {
    const url = backendUrlInput.value.trim();
    const steps = parseInt(maxStepsInput.value);
    
    if (!url) {
        alert('Backend URL cannot be empty');
        return;
    }
    
    if (steps < 1 || steps > 20) {
        alert('Max steps must be between 1 and 20');
        return;
    }
    
    CONFIG.backendUrl = url;
    CONFIG.maxSteps = steps;
    
    localStorage.setItem('backendUrl', url);
    localStorage.setItem('maxSteps', steps.toString());
    
    showStatus('✅ Settings saved!', 'success');
    setTimeout(closeSettings, 1000);
}

// Allow Enter key in textarea for multiple lines, Ctrl+Enter to submit
goalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        handleRunAgent();
    }
});
