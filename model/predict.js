const SimpleNeuralNetwork = require('./neural-network');
const path = require('path');

function normalize(value, min, max) {
    return (value - min) / (max - min);
}

const nn = SimpleNeuralNetwork.load(path.join(__dirname, 'threat-model.json'));

function detectThreat(duration, size, port, protocol) {
    const input = [
        normalize(duration, 0, 600),
        normalize(size, 0, 5000),
        normalize(port, 0, 65535),
        protocol === 'TCP' ? 0.5 : protocol === 'UDP' ? 1 : 0
    ];

    const output = nn.predict(input);
    const score = output[0];
    const isThreat = score > 0.5;

    return {
        isThreat,
        confidence: (isThreat ? score : 1 - score) * 100,
        score
    };
}

module.exports = { detectThreat };

// Example
if (require.main === module) {
    console.log(detectThreat(250, 4000, 80, 'TCP'));
}
