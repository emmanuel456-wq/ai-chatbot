const messagesContainer = document.getElementById('messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

function addMessage(text, isUser = false, isThreatCard = false) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${isUser ? 'user' : 'bot'}`;
    
    if (isThreatCard) {
        const { isThreat, confidence, score } = text;
        msgDiv.innerHTML = `
            <div class="threat-card">
                <div style="margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center;">
                    <strong>Threat Analysis Result</strong>
                    <span class="status-badge ${isThreat ? 'status-threat' : 'status-safe'}">
                        ${isThreat ? 'Threat Detected' : 'Secure'}
                    </span>
                </div>
                <p style="font-size: 0.9rem; margin-bottom: 5px;">Confidence: ${confidence.toFixed(2)}%</p>
                <div style="width: 100%; height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
                    <div style="width: ${confidence}%; height: 100%; background: ${isThreat ? '#ef4444' : '#10b981'}; transition: width 1s ease;"></div>
                </div>
                <p style="font-size: 0.8rem; color: var(--text-dim); margin-top: 10px;">
                    Neural Network Raw Score: ${score.toFixed(4)}
                </p>
            </div>
        `;
    } else {
        msgDiv.innerText = text;
    }

    messagesContainer.appendChild(msgDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

async function handleSend() {
    const text = userInput.value.trim();
    if (!text) return;

    addMessage(text, true);
    userInput.value = '';

    // Check if input looks like a log: "duration, size, port, protocol"
    const logParts = text.split(',').map(p => p.trim());
    
    if (logParts.length >= 3 && !isNaN(logParts[0])) {
        // It's likely a threat detection request
        const [duration, size, port, protocol] = logParts;
        
        addMessage("Analyzing network traffic patterns...");

        try {
            const response = await fetch('/api/threat-detect', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'x-api-key': 'cyber-guard-secret-2026' // In a real app, this would be managed securely
                },
                body: JSON.stringify({
                    duration: parseFloat(duration),
                    size: parseFloat(size),
                    port: parseInt(port),
                    protocol: protocol || 'TCP'
                })
            });
            const data = await response.json();
            
            setTimeout(() => {
                addMessage(data.analysis, false, true);
                if (data.analysis.isThreat) {
                    addMessage("WARNING: Unusual activity detected. This pattern strongly matches known exfiltration or scanning behavior. Recommending immediate firewall rule review.");
                } else {
                    addMessage("This traffic pattern appears consistent with normal system operations.");
                }
            }, 1000);

        } catch (err) {
            addMessage("Error connecting to the Threat Detection Engine.");
        }
    } else {
        // Regular chat
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });
            const data = await response.json();
            addMessage(data.reply);
        } catch (err) {
            addMessage("I'm currently offline. Please check the backend server.");
        }
    }
}

sendBtn.addEventListener('click', handleSend);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
});
