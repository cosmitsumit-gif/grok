
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";

const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [generatedVideos, setGeneratedVideos] = useState<{url: string, prompt: string}[]>([]);
  const [aspectRatio, setAspectRatio] = useState('16:9');

  const generateVideo = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    setStatusMessage('Initializing Veo engine...');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '1080p',
          aspectRatio: aspectRatio as any
        }
      });

      const loadingMessages = [
        "Analyzing scene dynamics...",
        "Simulating camera movement...",
        "Rendering temporal frames...",
        "Smoothing motion vectors...",
        "Applying cinematic lighting...",
        "Finalizing high-res output..."
      ];
      
      let msgIdx = 0;
      while (!operation.done) {
        setStatusMessage(loadingMessages[msgIdx % loadingMessages.length]);
        msgIdx++;
        await new Promise(resolve => setTimeout(resolve, 8000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const blob = await videoResponse.blob();
        const videoUrl = URL.createObjectURL(blob);
        setGeneratedVideos(prev => [{url: videoUrl, prompt}, ...prev]);
      }
    } catch (error: any) {
      console.error("Error generating video:", error);
      if (error?.message?.includes("Requested entity was not found")) {
        alert("Session error. Please re-select your API key.");
      } else {
        alert("Failed to generate video. Veo requires a valid paid project API key.");
      }
    } finally {
      setIsGenerating(false);
      setStatusMessage('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-8 border border-white/5 shadow-2xl">
        <h2 className="text-3xl font-bold mb-6">Cinematic Video Creation</h2>
        
        <div className="space-y-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A cinematic shot of a futuristic city with flying cars at sunset, detailed reflection on glass buildings..."
            className="w-full h-32 bg-black/40 border border-white/10 rounded-2xl p-4 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all resize-none"
          />

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Aspect Ratio</label>
            <div className="flex gap-2">
              <button 
                onClick={() => setAspectRatio('16:9')}
                className={`px-4 py-2 rounded-xl border text-sm transition-all ${aspectRatio === '16:9' ? 'bg-purple-600 border-purple-500 text-white' : 'bg-white/5 border-white/10 text-gray-400'}`}
              >
                16:9 Landscape
              </button>
              <button 
                onClick={() => setAspectRatio('9:16')}
                className={`px-4 py-2 rounded-xl border text-sm transition-all ${aspectRatio === '9:16' ? 'bg-purple-600 border-purple-500 text-white' : 'bg-white/5 border-white/10 text-gray-400'}`}
              >
                9:16 Portrait
              </button>
            </div>
          </div>

          <button
            onClick={generateVideo}
            disabled={isGenerating || !prompt}
            className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${
              isGenerating || !prompt 
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-xl hover:shadow-purple-600/20 active:scale-95'
            }`}
          >
            {isGenerating ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                {statusMessage || 'Directing...'}
              </span>
            ) : 'Generate Video'}
          </button>
          
          {isGenerating && (
            <div className="flex flex-col items-center gap-2 mt-4">
              <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                <div className="bg-purple-600 h-full animate-[shimmer_2s_infinite] w-1/3"></div>
              </div>
              <p className="text-xs text-purple-400/80 italic">This usually takes 1-3 minutes. Sit back and watch the magic.</p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-8">
        {generatedVideos.map((video, idx) => (
          <div key={idx} className="glass-panel rounded-3xl overflow-hidden border border-white/10 flex flex-col md:flex-row shadow-2xl">
            <div className={`w-full ${aspectRatio === '9:16' ? 'md:w-1/3' : 'md:w-2/3'}`}>
              <video src={video.url} controls className="w-full h-full object-cover" />
            </div>
            <div className="p-8 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-purple-500 uppercase">AuraVeo Generation</span>
                <h3 className="text-xl font-medium mt-2 leading-relaxed text-gray-200">"{video.prompt}"</h3>
              </div>
              <div className="mt-8 flex gap-3">
                <a href={video.url} download={`aura-video-${idx}.mp4`} className="bg-white/5 hover:bg-white/10 px-6 py-2 rounded-xl text-sm font-bold transition-all">Download MP4</a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VideoGenerator;
