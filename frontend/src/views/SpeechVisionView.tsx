import React, { useState } from 'react';
import { Mic, Volume2, Eye, Crop, UserCheck, ShieldAlert, Play, Square, Award } from 'lucide-react';

export default function SpeechVisionView() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceText, setVoiceText] = useState("Trigger auto-coder agent to review security logs");
  const [voiceProfile, setVoiceProfile] = useState("en-US-Standard-A");
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [ocrText, setOcrText] = useState("");
  const [imageAnalyzed, setImageAnalyzed] = useState(false);

  const startVoiceRecording = () => {
    setIsRecording(true);
    setRecordingSeconds(0);
    const interval = setInterval(() => {
      setRecordingSeconds(s => s + 1);
    }, 1000);
    setTimeout(() => {
      clearInterval(interval);
      setIsRecording(false);
      setRecordingSeconds(0);
    }, 4000);
  };

  const handleSynthesize = () => {
    setIsSynthesizing(true);
    setTimeout(() => {
      setIsSynthesizing(false);
      // Play brief synthesized signal sound
      const audio = new Audio("https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3");
      audio.volume = 0.2;
      audio.play().then(() => {
        setTimeout(() => audio.pause(), 3000); // Play only a brief snip
      }).catch(() => {});
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Speech & Vision Operations Hub</h1>
        <p className="text-gray-400">Trigger agent actions through voice commands, synthesize speech, and process images.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Speech Hub */}
        <div className="glass-panel p-6 rounded-xl space-y-6">
          <h3 className="text-lg font-semibold text-white flex items-center">
            <Mic className="h-5 w-5 text-blue-400 mr-2" /> Speech Commands & Synthesis
          </h3>

          {/* Voice input */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-300">Voice Assistant & Wake Word Detection</h4>
            <div className="bg-slate-950 p-4 border border-slate-900 rounded-lg flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-400">Wake word: 'Hey Supervisor'</span>
                <p className="text-xs text-gray-500 mt-1">Status: Listening in background...</p>
              </div>
              <button 
                onClick={startVoiceRecording}
                className={`p-4 rounded-full border transition-all ${
                  isRecording 
                  ? "bg-red-600/30 border-red-500 text-red-400 animate-pulse" 
                  : "bg-slate-900 border-slate-800 text-gray-400 hover:text-white"
                }`}
              >
                {isRecording ? <Square className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
              </button>
            </div>
            {isRecording && (
              <div className="flex flex-col items-center space-y-2 py-2">
                <div className="flex space-x-1 justify-center items-center">
                  <div className="h-4 w-1 bg-red-400 rounded animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="h-8 w-1 bg-red-500 rounded animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <div className="h-6 w-1 bg-red-400 rounded animate-bounce" style={{ animationDelay: '0.3s' }} />
                  <div className="h-10 w-1 bg-red-500 rounded animate-bounce" style={{ animationDelay: '0.4s' }} />
                  <div className="h-5 w-1 bg-red-400 rounded animate-bounce" style={{ animationDelay: '0.5s' }} />
                </div>
                <span className="text-[10px] text-gray-500 font-mono">Listening... {recordingSeconds}s / 4s</span>
              </div>
            )}
            {!isRecording && recordingSeconds === 0 && (
              <p className="text-xs text-slate-500 italic">Click the mic to record a command. Sample command will transcribe automatically.</p>
            )}
          </div>

          {/* Synthesis */}
          <div className="border-t border-slate-900 pt-6 space-y-4">
            <h4 className="text-sm font-medium text-gray-300">Text-To-Speech Synthesizer</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Target Voice Profile</label>
                <select 
                  value={voiceProfile}
                  onChange={e => setVoiceProfile(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="en-US-Standard-A">Male US (Standard-A)</option>
                  <option value="en-US-Wavenet-F">Female US (Wavenet-F)</option>
                  <option value="en-GB-Standard-B">Male UK (Standard-B)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Source Text</label>
                <input 
                  type="text" 
                  value={voiceText}
                  onChange={e => setVoiceText(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-sm text-white focus:outline-none"
                />
              </div>
              <button 
                onClick={handleSynthesize}
                disabled={isSynthesizing}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white font-medium py-2 rounded-lg text-sm flex items-center justify-center space-x-1"
              >
                <Volume2 className="h-4 w-4" />
                <span>{isSynthesizing ? "Generating speech..." : "Synthesize & Play Audio"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Vision Hub */}
        <div className="glass-panel p-6 rounded-xl space-y-6">
          <h3 className="text-lg font-semibold text-white flex items-center">
            <Eye className="h-5 w-5 text-cyan-400 mr-2" /> Vision & Image Processing
          </h3>

          <div className="space-y-4">
            <h4 className="text-sm font-medium text-gray-300">Upload Feed for Object Detection & OCR</h4>
            <div className="border-2 border-dashed border-slate-800 rounded-xl p-8 text-center flex flex-col items-center justify-center bg-slate-950/20">
              <Eye className="h-10 w-10 text-slate-700 mb-2" />
              <p className="text-xs text-gray-400">Drag and drop file here, or click to browse</p>
              <p className="text-[10px] text-gray-500 mt-1">Supports PNG, JPG (Max 5MB)</p>
              <button 
                onClick={() => {
                  setImageAnalyzed(true);
                  setOcrText("AI SUPERVISOR SYSTEM CONFIDENTIAL REPORT. SERIAL NO: 98411475.");
                }}
                className="mt-4 bg-slate-900 border border-slate-700 hover:border-slate-600 text-white font-semibold px-4 py-1.5 rounded-lg text-xs"
              >
                Analyze Mock Workstation Image
              </button>
            </div>

            {imageAnalyzed && (
              <div className="space-y-3 border-t border-slate-900 pt-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-cyan-400 font-bold uppercase tracking-wider">Vision Engine Output</span>
                  <span className="bg-blue-900 text-blue-300 px-2 py-0.5 rounded">Accuracy: 98.2%</span>
                </div>
                
                {/* Visual grid representations */}
                <div className="bg-slate-950 p-4 border border-slate-900 rounded-lg space-y-3 font-mono text-xs">
                  <div className="flex items-center space-x-2 text-green-400">
                    <UserCheck className="h-4 w-4" />
                    <span>Face Detected: Operations Admin (Verified)</span>
                  </div>
                  <div className="flex items-center space-x-2 text-cyan-400">
                    <Crop className="h-4 w-4" />
                    <span>Objects found: [Computer Monitor, Keyboard, Laptop]</span>
                  </div>
                  <div className="border-t border-slate-900 pt-2 text-gray-400">
                    <span className="text-[10px] text-gray-500 uppercase">OCR Text Lines:</span>
                    <p className="mt-1 text-gray-300">{ocrText}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
