const fs = require('fs');

/**
 * A simple Neural Network from scratch in Pure JavaScript
 * No dependencies required.
 */
class SimpleNeuralNetwork {
    constructor(inputNodes, hiddenNodes, outputNodes) {
        this.inputNodes = inputNodes;
        this.hiddenNodes = hiddenNodes;
        this.outputNodes = outputNodes;

        // Initialize weights with random values
        this.weightsIH = this.randomMatrix(this.hiddenNodes, this.inputNodes);
        this.weightsHO = this.randomMatrix(this.outputNodes, this.hiddenNodes);

        // Initialize biases
        this.biasH = Array(this.hiddenNodes).fill(0).map(() => Math.random() * 2 - 1);
        this.biasO = Array(this.outputNodes).fill(0).map(() => Math.random() * 2 - 1);

        this.learningRate = 0.1;
    }

    randomMatrix(rows, cols) {
        return Array(rows).fill(0).map(() => 
            Array(cols).fill(0).map(() => Math.random() * 2 - 1)
        );
    }

    sigmoid(x) {
        return 1 / (1 + Math.exp(-x));
    }

    sigmoidDerivative(x) {
        return x * (1 - x);
    }

    predict(inputArray) {
        // Hidden Layer Calculation
        let hidden = this.biasH.map((bias, i) => {
            let sum = bias;
            for (let j = 0; j < this.inputNodes; j++) {
                sum += this.weightsIH[i][j] * inputArray[j];
            }
            return this.sigmoid(sum);
        });

        // Output Layer Calculation
        let output = this.biasO.map((bias, i) => {
            let sum = bias;
            for (let j = 0; j < this.hiddenNodes; j++) {
                sum += this.weightsHO[i][j] * hidden[j];
            }
            return this.sigmoid(sum);
        });

        return output;
    }

    train(inputArray, targetArray) {
        // Feedforward (get hidden and output)
        let hidden = this.biasH.map((bias, i) => {
            let sum = bias;
            for (let j = 0; j < this.inputNodes; j++) {
                sum += this.weightsIH[i][j] * inputArray[j];
            }
            return this.sigmoid(sum);
        });

        let output = this.biasO.map((bias, i) => {
            let sum = bias;
            for (let j = 0; j < this.hiddenNodes; j++) {
                sum += this.weightsHO[i][j] * hidden[j];
            }
            return this.sigmoid(sum);
        });

        // Calculate Output Error
        let outputErrors = targetArray.map((target, i) => target - output[i]);

        // Calculate Hidden Layer Error
        let hiddenErrors = Array(this.hiddenNodes).fill(0).map((_, i) => {
            let error = 0;
            for (let j = 0; j < this.outputNodes; j++) {
                error += this.weightsHO[j][i] * outputErrors[j];
            }
            return error;
        });

        // Update Weights (Hidden -> Output)
        for (let i = 0; i < this.outputNodes; i++) {
            let gradient = outputErrors[i] * this.sigmoidDerivative(output[i]) * this.learningRate;
            for (let j = 0; j < this.hiddenNodes; j++) {
                this.weightsHO[i][j] += gradient * hidden[j];
            }
            this.biasO[i] += gradient;
        }

        // Update Weights (Input -> Hidden)
        for (let i = 0; i < this.hiddenNodes; i++) {
            let gradient = hiddenErrors[i] * this.sigmoidDerivative(hidden[i]) * this.learningRate;
            for (let j = 0; j < this.inputNodes; j++) {
                this.weightsIH[i][j] += gradient * inputArray[j];
            }
            this.biasH[i] += gradient;
        }
    }

    save(filename) {
        const data = JSON.stringify(this);
        fs.writeFileSync(filename, data);
    }

    static load(filename) {
        const data = fs.readFileSync(filename);
        const obj = JSON.parse(data);
        const nn = new SimpleNeuralNetwork(obj.inputNodes, obj.hiddenNodes, obj.outputNodes);
        nn.weightsIH = obj.weightsIH;
        nn.weightsHO = obj.weightsHO;
        nn.biasH = obj.biasH;
        nn.biasO = obj.biasO;
        return nn;
    }
}

module.exports = SimpleNeuralNetwork;
