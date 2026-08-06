/**
 * JetsonAdapter.js
 * Communication adapter for NVIDIA Jetson edge AI compute modules.
 * Connects via REST to a Jetson-hosted API server (e.g. FastAPI/Flask).
 */

import { RESTAdapter } from './RESTAdapter';

export class JetsonAdapter extends RESTAdapter {
  constructor(robotId, config = {}) {
    super(robotId, {
      baseUrl: `http://${config.ip || '192.168.1.100'}:${config.port || 8080}`,
      ...config,
    });
    this.adapterType = 'Jetson';
  }

  /** Run YOLO/TensorRT inference on the Jetson edge device. */
  async runInference(modelName, imageBase64) {
    return this.sendCommand('INFER', { model: modelName, image: imageBase64 });
  }

  /** Get GPU utilization and CUDA stats. */
  async getGPUStats() {
    try {
      const res = await fetch(`${this.config.baseUrl}/api/gpu`, {
        signal: AbortSignal.timeout(3000)
      });
      return res.ok ? await res.json() : null;
    } catch (err) {
      this._logError(`getGPUStats failed: ${err.message}`);
      return null;
    }
  }

  /** Load a TensorRT model onto the Jetson engine. */
  async loadModel(modelPath) {
    return this.sendCommand('LOAD_MODEL', { path: modelPath });
  }
}
