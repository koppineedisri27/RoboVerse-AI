import React, { useState, useRef, useEffect } from 'react';
import { ScanEye } from 'lucide-react';
import { CameraViewer } from './CameraViewer';
import { DetectionOverlay } from './DetectionOverlay';
import { DetectionPanel } from './DetectionPanel';
import { CameraSettings } from './CameraSettings';
import { AIModelSelector } from './AIModelSelector';
import { RecordingControls } from './RecordingControls';

import { cameraService, CAMERA_SOURCES } from '../../services/vision/cameraService';
import { inferenceEngine, AI_MODELS } from '../../services/vision/inferenceEngine';
import { logDetection } from '../../services/vision/detectionService';

export const VisionPage = () => {
  const videoRef = useRef(null);
  
  const [cameraSource, setCameraSource] = useState(CAMERA_SOURCES.WEBCAM);
  const [aiModel, setAiModel] = useState(AI_MODELS.YOLOv11);
  
  const [isStreaming, setIsStreaming] = useState(false);
  const [isSimulated, setIsSimulated] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [streamError, setStreamError] = useState('');
  
  const [detections, setDetections] = useState([]);
  const [fps, setFps] = useState(0);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cameraService.stopStream(videoRef);
      inferenceEngine.stopInference();
    };
  }, []);

  const handleStartStream = async () => {
    setStreamError('');
    setIsStreaming(true);
    
    const result = await cameraService.startStream(cameraSource, videoRef);
    if (result.success) {
      setIsSimulated(!!result.simulated);
      startInference();
    } else {
      setIsStreaming(false);
      setStreamError(result.error || 'Failed to start camera feed.');
    }
  };

  const handleStopStream = () => {
    cameraService.stopStream(videoRef);
    inferenceEngine.stopInference();
    setIsStreaming(false);
    setIsSimulated(false);
    setDetections([]);
    setFps(0);
  };

  const startInference = () => {
    inferenceEngine.setModel(aiModel);
    
    let frameCount = 0;
    let lastTime = Date.now();
    
    inferenceEngine.onDetect((newDetections) => {
      setDetections(newDetections);
      
      // Calculate mock FPS
      frameCount++;
      const now = Date.now();
      if (now - lastTime >= 1000) {
        setFps(frameCount);
        frameCount = 0;
        lastTime = now;
      }

      // Log high confidence detections to Firestore
      newDetections.forEach(det => {
        if (parseFloat(det.confidence) > 0.85) {
          logDetection({
            objectName: det.className,
            confidence: det.confidence,
            cameraSource: cameraSource,
            aiModel: aiModel,
          });
        }
      });
    });

    inferenceEngine.startInference(30); // Request 30 FPS inference
  };

  const handleSnapshot = () => {
    const dataUrl = cameraService.takeSnapshot(videoRef);
    if (dataUrl) {
      console.log('Snapshot taken (Base64 string ready for upload).');
      // In production: upload dataUrl to Firebase Storage
    }
  };

  const handleToggleRecord = () => {
    if (isRecording) {
      cameraService.stopRecording();
      setIsRecording(false);
    } else {
      cameraService.startRecording();
      setIsRecording(true);
    }
  };

  const handleSourceChange = (source) => {
    setCameraSource(source);
    if (isStreaming) {
      handleStopStream();
    }
  };

  const handleModelChange = (model) => {
    setAiModel(model);
    if (isStreaming) {
      inferenceEngine.setModel(model);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto h-full flex flex-col">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold font-mono text-slate-100 flex items-center gap-3">
          <ScanEye className="w-7 h-7 text-cyan-400" />
          AI Vision Subsystem
        </h2>
        <p className="text-sm font-sans text-slate-400 mt-1">
          Real-time object detection and spatial perception engine.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-0">
        
        {/* Main Feed Area */}
        <div className="lg:col-span-3 flex flex-col gap-6 h-full">
          {/* Video Container */}
          <div className="relative flex-1 min-h-[400px]">
            <CameraViewer 
              videoRef={videoRef}
              isStreaming={isStreaming}
              isSimulated={isSimulated}
              error={streamError}
            />
            {isStreaming && (
              <DetectionOverlay detections={detections} fps={fps} />
            )}
          </div>
          
          {/* Bottom Controls */}
          <RecordingControls 
            isStreaming={isStreaming}
            isRecording={isRecording}
            onStartStream={handleStartStream}
            onStopStream={handleStopStream}
            onSnapshot={handleSnapshot}
            onToggleRecord={handleToggleRecord}
          />
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-1 space-y-6 flex flex-col">
          <CameraSettings 
            currentSource={cameraSource}
            onSourceChange={handleSourceChange}
            disabled={isStreaming}
          />
          <AIModelSelector 
            currentModel={aiModel}
            onModelChange={handleModelChange}
            isInferencing={isStreaming}
          />
          <div className="flex-1 min-h-[300px]">
            <DetectionPanel detections={detections} isInferencing={isStreaming} />
          </div>
        </div>

      </div>
    </div>
  );
};
