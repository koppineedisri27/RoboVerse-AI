/**
 * Camera Service - Manages camera stream lifecycle.
 * Supports placeholders for Webcam, IP Camera, ROS2 Topic, and Simulation.
 */

export const CAMERA_SOURCES = {
  WEBCAM: 'Webcam',
  IP_CAMERA: 'IP Camera',
  USB_CAMERA: 'USB Camera',
  ESP32: 'ESP32-CAM',
  ROS2: 'ROS2 Camera Topic',
  SIMULATION: 'Simulation Camera',
};

class CameraService {
  constructor() {
    this.currentStream = null;
    this.isRecording = false;
  }

  async startStream(sourceType, videoElementRef) {
    console.log(`[CameraService] Initializing stream for: ${sourceType}`);
    
    if (sourceType === CAMERA_SOURCES.WEBCAM || sourceType === CAMERA_SOURCES.USB_CAMERA) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        this.currentStream = stream;
        if (videoElementRef && videoElementRef.current) {
          videoElementRef.current.srcObject = stream;
        }
        return { success: true };
      } catch (err) {
        console.error('[CameraService] Failed to access webcam:', err);
        return { success: false, error: err.message };
      }
    } else {
      // Placeholder for IP/ROS2/Simulation streams
      // In production, this would connect to a WebRTC or MJPEG stream
      console.log(`[CameraService] ${sourceType} stream simulated.`);
      return { success: true, simulated: true };
    }
  }

  stopStream(videoElementRef) {
    if (this.currentStream) {
      this.currentStream.getTracks().forEach(track => track.stop());
      this.currentStream = null;
    }
    if (videoElementRef && videoElementRef.current) {
      videoElementRef.current.srcObject = null;
    }
    console.log('[CameraService] Stream stopped.');
  }

  takeSnapshot(videoElementRef) {
    if (!videoElementRef || !videoElementRef.current) return null;
    
    const canvas = document.createElement('canvas');
    canvas.width = videoElementRef.current.videoWidth;
    canvas.height = videoElementRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoElementRef.current, 0, 0, canvas.width, canvas.height);
    
    return canvas.toDataURL('image/jpeg');
  }

  startRecording() {
    this.isRecording = true;
    console.log('[CameraService] Recording started.');
    // Future: implement MediaRecorder API
  }

  stopRecording() {
    this.isRecording = false;
    console.log('[CameraService] Recording stopped.');
  }
}

export const cameraService = new CameraService();
