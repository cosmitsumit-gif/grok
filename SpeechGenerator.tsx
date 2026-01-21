
import React, { useState } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import { VOICES, VoiceOption } from '../types';

const SpeechGenerator: React.FC = () => {
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>(VOICES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState<{url: string, text: string, voice: string}[]>([]);

  // Base64 decoding helper
  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  // Audio decoding helper for raw PCM
  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const generateSpeech = async () => {
    if (!text) return;
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Inject character refinement prompt instructions
      let refinement = "";
      if (selectedVoice.id === 'chintu') {
        refinement = "Speak in a cheerful, clear, and high-pitched voice of a young boy named Chintu. ";
      } else if (selectedVoice.id === 'viraj') {
        refinement = "Speak in a deep, authoritative, and smooth male voice named Viraj. ";
      } else if (selectedVoice.id === 'kanika') {
        refinement = "Speak in a professional, clear, and refined female voice named Kanika. ";
      } else if (selectedVoice.id === 'monika') {
        refinement = "Speak in a warm, friendly, and expressive female voice named Monika. ";
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `${refinement}${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedVoice.prebuiltVoice },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        // Prepare for playback and history
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const decodedBytes = decode(base64Audio);
        const audioBuffer = await decodeAudioData(decodedBytes, audioContext, 24000, 1);
        
        // To create a persistent URL for history/download, we wrap it in a wav container or just use raw playback
        // For simple playback:
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.start();

        // Convert raw PCM to a downloadable Blob (simplified as a visual history entry)
        const blob = new Blob([decodedBytes], { type: 'audio/pcm' });
        const url = URL.createObjectURL(blob);
        setHistory(prev => [{ url, text, voice: selectedVoice.name }, ...prev]);
      }
    } catch (error) {
      console.error("Error generating speech:", error);
      alert("Speech generation failed. Ensure your API key has access to Gemini 2.5 TTS.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-8 border border-white/5 shadow-2xl">
        <h2 className="text-3xl font-bold mb-6">AI Voice Narration</h2>
        
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {VOICES.map((voice) => (
              <button
                key={voice.id}
                onClick={() => setSelectedVoice(voice)}
                className={`p-4 rounded-2xl border transition-all text-left flex flex-col gap-1 ${
                  selectedVoice.id === voice.id 
                    ? 'bg-blue-600 border-blue-500 shadow-lg shadow-blue-600/20' 
                    : 'bg-white/5 border-white/10 hover:border-white/20'
                }`}
              >
                <span className="font-bold text-sm">{voice.name}</span>
                <span className="text-[10px] text-white/50">{voice.description}</span>
              </button>
            ))}
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type what the character should say... (e.g., 'Hello friends, it is a beautiful day for an adventure!')"
            className="w-full h-32 bg-black/40 border border-white/10 rounded-2xl p-4 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all resize-none"
          />

          <button
            onClick={generateSpeech}
            disabled={isGenerating || !text}
            className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${
              isGenerating || !text 
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:shadow-xl hover:shadow-blue-600/20 active:scale-95'
            }`}
          >
            {isGenerating ? 'Refining Audio...' : `Speak as ${selectedVoice.name}`}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-400 px-2">Voice History</h3>
        {history.length === 0 && (
          <div className="text-center py-12 glass-panel rounded-3xl border border-dashed border-white/10 text-gray-600">
            Generated voice clips will appear here
          </div>
        )}
        {history.map((item, idx) => (
          <div key={idx} className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center gap-6 animate-fade-in">
            <div className="w-12 h-12 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-500 font-bold">
              {item.voice[0]}
            </div>
            <div className="flex-1">
              <div className="text-xs font-bold text-blue-500 uppercase tracking-widest">{item.voice}</div>
              <p className="text-gray-300 mt-1 italic">"{item.text}"</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  const audio = new Audio(item.url);
                  audio.play();
                }}
                className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all"
              >
                ▶️ Play
              </button>
              <a 
                href={item.url} 
                download={`aura-speech-${idx}.pcm`}
                className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all"
              >
                💾 Download
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SpeechGenerator;
