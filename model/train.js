const SimpleNeuralNetwork = require('./neural-network');
const path = require('path');

function normalize(value, min, max) {
    return (value - min) / (max - min);
}

function generateTrainingData(num = 1000) {
    const data = [];
    for (let i = 0; i < num; i++) {
        const isThreat = Math.random() > 0.8;
        let features;
        if (isThreat) {
            // Threat: High duration, high packet size, port 80/443
            features = [
                normalize(Math.random() * 500 + 100, 0, 600), // duration
                normalize(Math.random() * 4000 + 1000, 0, 5000), // size
                normalize(80, 0, 65535), // port
                0.5 // protocol
            ];
            data.push({ input: features, output: [1] });
        } else {
            // Normal: Low duration, small packets, random ports
            features = [
                normalize(Math.random() * 10, 0, 600),
                normalize(Math.random() * 500, 0, 5000),
                normalize(Math.floor(Math.random() * 65535), 0, 65535),
                0 // protocol
            ];
            data.push({ input: features, output: [0] });
        }
    }
    return data;
}

const nn = new SimpleNeuralNetwork(4, 8, 1);
const trainingData = generateTrainingData(5000);

console.log('Training Threat Detection Model...');
for (let epoch = 0; epoch < 100; epoch++) {
    trainingData.forEach(item => {
        nn.train(item.input, item.output);
    });
    if (epoch % 10 === 0) {
        console.log(`Epoch ${epoch} complete`);
    }
}

nn.save(path.join(__dirname, 'threat-model.json'));
console.log('Model saved as threat-model.json');

// Test
const testNormal = [normalize(5, 0, 600), normalize(100, 0, 5000), normalize(50000, 0, 65535), 0];
const testThreat = [normalize(300, 0, 600), normalize(3500, 0, 5000), normalize(80, 0, 65535), 0.5];

console.log('Normal Test Prediction:', nn.predict(testNormal)[0]);
console.log('Threat Test Prediction:', nn.predict(testThreat)[0]);
