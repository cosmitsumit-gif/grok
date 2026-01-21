
import React, { useState, useEffect } from 'react';
import { ToolType } from './types';
import ImageGenerator from './components/ImageGenerator';
import VideoGenerator from './components/VideoGenerator';
import SpeechGenerator from './components/SpeechGenerator';

const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<ToolType>(ToolType.IMAGE);
  const [hasKey, setHasKey] = useState<boolean>(false);

  useEffect(() => {
    const checkKey = async () => {
      // @ts-ignore
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        // @ts-ignore
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      } else {
        // Fallback for non-framed environment if needed, but here we assume API_KEY is present
        setHasKey(true);
      }
    };
    checkKey();
  }, []);

  const handleOpenKeySelector = async () => {
    // @ts-ignore
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-xl">A</div>
          <h1 className="text-xl font-bold gradient-text">AuraStudio</h1>
        </div>

        <nav className="hidden md:flex items-center gap-1 bg-black/40 rounded-full p-1 border border-white/5">
          <button
            onClick={() => setActiveTool(ToolType.IMAGE)}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${activeTool === ToolType.IMAGE ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}
          >
            Image Gen
          </button>
          <button
            onClick={() => setActiveTool(ToolType.VIDEO)}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${activeTool === ToolType.VIDEO ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}
          >
            Video Gen
          </button>
          <button
            onClick={() => setActiveTool(ToolType.SPEECH)}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${activeTool === ToolType.SPEECH ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}
          >
            Speech (TTS)
          </button>
        </nav>

        <div>
          {!hasKey ? (
            <button
              onClick={handleOpenKeySelector}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black text-sm font-bold rounded-lg transition-colors"
            >
              Select API Key
            </button>
          ) : (
            <div className="text-xs text-green-400 flex items-center gap-2">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              Ready
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        {!hasKey && (
          <div className="mb-8 p-6 bg-amber-900/20 border border-amber-500/30 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-amber-400 font-bold text-lg">API Key Required for Advanced Models</h2>
              <p className="text-amber-200/70 text-sm">Please select a paid GCP project API key to use Veo and high-resolution Imagen models.</p>
              <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-xs text-amber-500 underline mt-1 block">
                Learn more about billing
              </a>
            </div>
            <button
              onClick={handleOpenKeySelector}
              className="whitespace-nowrap px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-xl transition-all shadow-xl shadow-amber-500/20"
            >
              Setup Access
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8">
          {activeTool === ToolType.IMAGE && <ImageGenerator />}
          {activeTool === ToolType.VIDEO && <VideoGenerator />}
          {activeTool === ToolType.SPEECH && <SpeechGenerator />}
        </div>
      </main>

      {/* Mobile Footer Nav */}
      <div className="md:hidden sticky bottom-0 z-50 glass-panel border-t border-white/10 p-4 flex justify-around">
        <button onClick={() => setActiveTool(ToolType.IMAGE)} className={`flex flex-col items-center gap-1 ${activeTool === ToolType.IMAGE ? 'text-blue-500' : 'text-gray-500'}`}>
          <div className="w-6 h-6 flex items-center justify-center">🖼️</div>
          <span className="text-[10px] font-bold">Image</span>
        </button>
        <button onClick={() => setActiveTool(ToolType.VIDEO)} className={`flex flex-col items-center gap-1 ${activeTool === ToolType.VIDEO ? 'text-blue-500' : 'text-gray-500'}`}>
          <div className="w-6 h-6 flex items-center justify-center">🎥</div>
          <span className="text-[10px] font-bold">Video</span>
        </button>
        <button onClick={() => setActiveTool(ToolType.SPEECH)} className={`flex flex-col items-center gap-1 ${activeTool === ToolType.SPEECH ? 'text-blue-500' : 'text-gray-500'}`}>
          <div className="w-6 h-6 flex items-center justify-center">🔊</div>
          <span className="text-[10px] font-bold">Speech</span>
        </button>
      </div>
    </div>
  );
};

export default App;
