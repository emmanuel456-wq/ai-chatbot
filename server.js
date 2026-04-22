require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { detectThreat } = require('./model/predict');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// AUTO-TRAIN CHECK: Ensures the model exists before the server starts
const modelPath = path.join(__dirname, 'model', 'threat-model.json');
if (!fs.existsSync(modelPath)) {
    console.log('AI Model not found. Starting automatic training...');
    try {
        // We require the training script and run it
        require('./model/train.js');
        console.log('Auto-training complete.');
    } catch (err) {
        console.error('Failed to auto-train model:', err);
    }
}

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// SECURITY MIDDLEWARE: Protects your custom AI API
const authenticateAPI = (req, res, next) => {
    const apiKey = req.header('x-api-key');
    const validKey = process.env.MY_AI_API_KEY || 'cyber-guard-secret-2026';
    
    if (!apiKey || apiKey !== validKey) {
        return res.status(401).json({ error: 'Unauthorized: Invalid or missing API Key.' });
    }
    next();
};

// 1. Custom AI Threat Detection API (Protected)
app.post('/api/threat-detect', authenticateAPI, (req, res) => {
    const { duration, size, port, protocol } = req.body;
    
    if (duration === undefined || !size || !port) {
        return res.status(400).json({ error: 'Missing required network parameters.' });
    }

    const result = detectThreat(duration, size, port, protocol);
    res.json({
        success: true,
        analysis: result,
        timestamp: new Date().toISOString()
    });
});

// 2. Chatbot Message API (Mock for now, can connect to Gemini later)
app.post('/api/chat', (req, res) => {
    const { message } = req.body;
    
    // Simulate AI thinking
    let response = "I'm your Cybersecurity Assistant. How can I help you today?";
    
    if (message.toLowerCase().includes('threat') || message.toLowerCase().includes('log')) {
        response = "I can analyze network logs for you. Try sending data like: { duration: 300, size: 4000, port: 80, protocol: 'TCP' }";
    }

    res.json({ reply: response });
});

app.listen(PORT, () => {
    console.log(`AI Chatbot & Threat API running at http://localhost:${PORT}`);
});
