/**
 * Inference Engine - AI Model abstraction layer.
 * Prepares structure for integrating YOLOv8, YOLOv11, ONNX, and TensorFlow models.
 * Currently uses a mock detection generator for UI development.
 */

export const AI_MODELS = {
  YOLOv11: 'YOLOv11 (TensorRT)',
  YOLOv8: 'YOLOv8 (ONNX)',
  TENSORFLOW: 'TensorFlow Lite',
  OPENVINO: 'Intel OpenVINO',
};

export const CLASSES = [
  'Human', 'Bottle', 'Cup', 'Box', 'Tool', 'Fragile Object', 'Elephant', 'Robot'
];

class InferenceEngine {
  constructor() {
    this.currentModel = AI_MODELS.YOLOv11;
    this.isRunning = false;
    this.detectionInterval = null;
    this.onDetectCallback = null;
  }

  setModel(modelName) {
    this.currentModel = modelName;
    console.log(`[InferenceEngine] Switched to model: ${modelName}`);
  }

  onDetect(callback) {
    this.onDetectCallback = callback;
  }

  startInference(fps = 10) {
    if (this.isRunning) return;
    this.isRunning = true;
    
    console.log(`[InferenceEngine] Starting inference loop at ${fps} FPS`);
    
    // Mock inference loop
    this.detectionInterval = setInterval(() => {
      if (this.onDetectCallback) {
        this.onDetectCallback(this._generateMockDetections());
      }
    }, 1000 / fps);
  }

  stopInference() {
    this.isRunning = false;
    if (this.detectionInterval) {
      clearInterval(this.detectionInterval);
      this.detectionInterval = null;
    }
    console.log('[InferenceEngine] Inference stopped.');
  }

  _generateMockDetections() {
    const numDetections = Math.floor(Math.random() * 4); // 0 to 3 objects
    const detections = [];
    
    for (let i = 0; i < numDetections; i++) {
      detections.push({
        id: `det-${Date.now()}-${i}`,
        className: CLASSES[Math.floor(Math.random() * CLASSES.length)],
        confidence: (0.5 + Math.random() * 0.49).toFixed(2), // 0.50 to 0.99
        bbox: {
          x: Math.random() * 80, // percentage
          y: Math.random() * 80,
          w: 10 + Math.random() * 20,
          h: 10 + Math.random() * 30,
        }
      });
    }
    
    return detections;
  }
}

export const inferenceEngine = new InferenceEngine();
