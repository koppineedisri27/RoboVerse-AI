import React from 'react';
import { Camera, Video, Square, StopCircle } from 'lucide-react';

export const RecordingControls = ({ 
  isStreaming, 
  isRecording, 
  onStartStream, 
  onStopStream, 
  onSnapshot, 
  onToggleRecord 
}) => {
  return (
    <div className="glass-panel p-4 rounded-2xl border border-cyan-500/20 shadow-xl flex items-center justify-between">
      <div className="flex gap-3">
        {!isStreaming ? (
          <button
            onClick={onStartStream}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-semibold hover:bg-cyan-500/20 transition-colors"
          >
            <Camera className="w-4 h-4" />
            START FEED
          </button>
        ) : (
          <button
            onClick={onStopStream}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 text-xs font-mono font-semibold hover:bg-slate-700 transition-colors"
          >
            <StopCircle className="w-4 h-4" />
            STOP FEED
          </button>
        )}
      </div>

      <div className="flex gap-3">
        <button
          onClick={onSnapshot}
          disabled={!isStreaming}
          className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors disabled:opacity-50"
          title="Take Snapshot"
        >
          <Camera className="w-4 h-4" />
        </button>
        <button
          onClick={onToggleRecord}
          disabled={!isStreaming}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-mono font-semibold transition-colors disabled:opacity-50 ${
            isRecording 
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20' 
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/40'
          }`}
        >
          {isRecording ? <Square className="w-4 h-4" /> : <Video className="w-4 h-4" />}
          {isRecording ? 'REC' : 'RECORD'}
        </button>
      </div>
    </div>
  );
};
