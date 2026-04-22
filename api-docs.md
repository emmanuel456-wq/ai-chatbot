# CyberGuard Threat Detection API Documentation

Welcome to your custom AI API. You can use this endpoint to analyze network traffic patterns for potential cybersecurity threats.

## Base URL
`http://localhost:5000`

## Endpoints

### 1. Detect Threat
Analyzes a single network log sample.

**URL**: `/api/threat-detect`  
**Method**: `POST`  
**Headers**:
- `Content-Type: application/json`
- `x-api-key: cyber-guard-secret-2026`

**Body**:
```json
{
    "duration": 300,
    "size": 4500,
    "port": 80,
    "protocol": "TCP"
}
```

**Success Response (200 OK)**:
```json
{
    "success": true,
    "analysis": {
        "isThreat": true,
        "confidence": 99.85,
        "score": 0.9985
    },
    "timestamp": "2026-04-22T10:05:00Z"
}
```

---

## Example Usage (cURL)
```bash
curl -X POST http://localhost:5000/api/threat-detect \
     -H "Content-Type: application/json" \
     -H "x-api-key: cyber-guard-secret-2026" \
     -d '{"duration": 10, "size": 100, "port": 443, "protocol": "TCP"}'
```
