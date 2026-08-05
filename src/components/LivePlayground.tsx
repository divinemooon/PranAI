import React, { useState, useEffect, useRef } from 'react';
import { SAMPLE_GGUF_MODELS } from '../data/architectureData';
import { GgufModelSpec } from '../types';
import { Play, Square, Settings, Cpu, Zap, RefreshCw, Send, Smartphone, MessageSquare } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  isStreaming?: boolean;
}

export const LivePlayground: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState<GgufModelSpec>(SAMPLE_GGUF_MODELS[0]);
  const [temperature, setTemperature] = useState<number>(0.7);
  const [topK, setTopK] = useState<number>(40);
  const [threads, setThreads] = useState<number>(4);
  const [contextSize, setContextSize] = useState<number>(4096);
  const [systemPrompt, setSystemPrompt] = useState<string>('You are PranAI, a fast, private on-device LLM running offline via llama.cpp.');
  const [thermalLevel, setThermalLevel] = useState<'NONE' | 'MODERATE' | 'SEVERE'>('NONE');

  const [promptInput, setPromptInput] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: 'Hello! I am PranAI, running on-device via native llama.cpp C++ binaries. How can I help you today?'
    }
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [tokensPerSecond, setTokensPerSecond] = useState<number>(0);
  const [generatedTokenCount, setGeneratedTokenCount] = useState<number>(0);

  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Pre-baked responses for realistic simulation
  const mockResponses: Record<string, string> = {
    default: "PranAI on-device inference executing cleanly! Utilizing ARM64 NEON FP16 instructions and OpenMP 4-thread execution. All data remains completely private on local Android device storage without sending a single byte to external cloud servers.",
    arch: "PranAI uses Clean Architecture with MVVM and Unidirectional Data Flow. The heavy llama.cpp C++ loop runs on a dedicated single-thread dispatcher and emits tokens via callbackFlow directly into Jetpack Compose.",
    quant: "Quantization shrinks 16-bit floating point weights into 4-bit integers (Q4_K_M). This reduces RAM usage from 14GB down to 2GB while preserving over 98% of model perplexity!"
  };

  const handleSendMessage = (textToSend?: string) => {
    const query = textToSend || promptInput;
    if (!query.trim() || isGenerating) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query
    };

    const assistantMsgId = `assistant-${Date.now()}`;
    const initialAssistantMsg: ChatMessage = {
      id: assistantMsgId,
      sender: 'assistant',
      text: '',
      isStreaming: true
    };

    setMessages((prev) => [...prev, userMsg, initialAssistantMsg]);
    if (!textToSend) setPromptInput('');
    setIsGenerating(true);

    // Determine mock response
    let responseText = mockResponses.default;
    if (query.toLowerCase().includes('arch') || query.toLowerCase().includes('clean')) {
      responseText = mockResponses.arch;
    } else if (query.toLowerCase().includes('quant') || query.toLowerCase().includes('ram')) {
      responseText = mockResponses.quant;
    }

    // Adjust generation speed based on thermal status and thread count
    const threadMultiplier = threads / 4.0;
    const thermalPenalty = thermalLevel === 'MODERATE' ? 0.7 : thermalLevel === 'SEVERE' ? 0.4 : 1.0;
    const baseTps = (30 / (selectedModel.parameterCount / 2)) * threadMultiplier * thermalPenalty;
    const currentTps = Math.max(5, Math.round(baseTps * 10) / 10);
    setTokensPerSecond(currentTps);

    // Stream tokens word by word
    const words = responseText.split(' ');
    let wordIndex = 0;
    let accumulatedText = '';

    const intervalMs = Math.max(50, Math.round(1000 / currentTps));

    const streamInterval = setInterval(() => {
      if (wordIndex < words.length) {
        accumulatedText += (wordIndex === 0 ? '' : ' ') + words[wordIndex];
        wordIndex++;
        setGeneratedTokenCount((prev) => prev + 1);

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, text: accumulatedText, isStreaming: true }
              : msg
          )
        );
      } else {
        clearInterval(streamInterval);
        setIsGenerating(false);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, isStreaming: false }
              : msg
          )
        );
      }
    }, intervalMs);
  };

  const handleStop = () => {
    setIsGenerating(false);
    setMessages((prev) =>
      prev.map((msg) => (msg.isStreaming ? { ...msg, isStreaming: false } : msg))
    );
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="flex items-center space-x-3 text-cyan-400 text-xs font-mono font-semibold tracking-wider uppercase mb-2">
          <Play className="w-4 h-4" /> Live Interactive PranAI Simulator
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
          Interactive On-Device Llama.cpp Inference Playground
        </h1>
        <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Experience real-time local token streaming, adjust generation hyper-parameters (Temperature, Top-K, System Prompt, Context Size), and observe the impact of thread count and thermal throttling on inference velocity.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Parameter Controls Panel */}
        <div className="space-y-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
          <h2 className="text-sm font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2 border-b border-slate-800 pb-3">
            <Settings className="w-4 h-4 text-cyan-400" />
            <span>Generation Config</span>
          </h2>

          {/* Model Selector */}
          <div>
            <label className="text-xs font-mono text-slate-400 block mb-1.5">GGUF Model</label>
            <select
              value={selectedModel.id}
              onChange={(e) => {
                const found = SAMPLE_GGUF_MODELS.find((m) => m.id === e.target.value);
                if (found) setSelectedModel(found);
              }}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg p-2.5 font-mono focus:border-cyan-500"
            >
              {SAMPLE_GGUF_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.quantType}, {m.sizeGb}GB)
                </option>
              ))}
            </select>
          </div>

          {/* Temperature Slider */}
          <div>
            <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
              <span>Temperature</span>
              <span className="text-cyan-300 font-bold">{temperature}</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1.5}
              step={0.05}
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          {/* Top-K Slider */}
          <div>
            <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
              <span>Top-K Sampling</span>
              <span className="text-cyan-300 font-bold">{topK}</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={topK}
              onChange={(e) => setTopK(parseInt(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          {/* CPU Thread Count */}
          <div>
            <div className="flex justify-between text-xs font-mono text-slate-400 mb-1">
              <span>OpenMP CPU Threads</span>
              <span className="text-purple-300 font-bold">{threads} Threads</span>
            </div>
            <div className="grid grid-cols-4 gap-2 font-mono text-xs">
              {[1, 2, 4, 8].map((t) => (
                <button
                  key={t}
                  onClick={() => setThreads(t)}
                  className={`py-1.5 rounded border text-center font-bold ${
                    threads === t
                      ? 'bg-purple-950 border-purple-500 text-purple-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Thermal Level Simulator Toggle */}
          <div>
            <label className="text-xs font-mono text-slate-400 block mb-1.5">Simulated SoC Thermal Status</label>
            <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
              {(['NONE', 'MODERATE', 'SEVERE'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setThermalLevel(lvl)}
                  className={`py-1.5 rounded border text-center font-bold ${
                    thermalLevel === lvl
                      ? lvl === 'NONE'
                        ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                        : lvl === 'MODERATE'
                        ? 'bg-amber-950 border-amber-500 text-amber-300'
                        : 'bg-rose-950 border-rose-500 text-rose-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* System Prompt */}
          <div>
            <label className="text-xs font-mono text-slate-400 block mb-1">System Prompt</label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={2}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-slate-300 focus:border-cyan-500"
            ></textarea>
          </div>
        </div>

        {/* Right Column: Interactive Chat Interface */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-[600px]">
          {/* Top Metrics Strip */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs font-mono">
            <div className="flex items-center space-x-2">
              <Smartphone className="w-4 h-4 text-cyan-400" />
              <span className="text-slate-200 font-bold">{selectedModel.name}</span>
            </div>

            <div className="flex items-center space-x-3">
              <span className="text-slate-400">
                Speed: <strong className="text-cyan-300">{isGenerating ? `${tokensPerSecond} t/s` : '0 t/s'}</strong>
              </span>
              <span className="text-slate-400">
                Thermal: <strong className={thermalLevel === 'NONE' ? 'text-emerald-400' : 'text-amber-400'}>{thermalLevel}</strong>
              </span>
            </div>
          </div>

          {/* Chat Messages List */}
          <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-2 font-sans text-xs sm:text-sm">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl p-3.5 border ${
                      isUser
                        ? 'bg-cyan-600/20 border-cyan-500/40 text-slate-100 rounded-br-none'
                        : 'bg-slate-950 border-slate-800 text-slate-200 rounded-bl-none'
                    }`}
                  >
                    <div className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
                      <span>{isUser ? 'User' : 'PranAI (llama.cpp)'}</span>
                      {!isUser && <Cpu className="w-3 h-3 text-cyan-400 inline ml-1" />}
                    </div>
                    <p className="leading-relaxed whitespace-pre-wrap">
                      {msg.text}
                      {msg.isStreaming && <span className="inline-block w-2 h-4 bg-cyan-400 animate-pulse ml-1 align-middle"></span>}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={chatBottomRef} />
          </div>

          {/* Prompt Templates Quick Buttons */}
          <div className="flex space-x-2 mb-3 overflow-x-auto pb-1 no-scrollbar text-xs font-mono">
            <button
              onClick={() => handleSendMessage('Explain how llama.cpp runs on Android ARM64 NEON.')}
              className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg whitespace-nowrap"
            >
              💡 How does llama.cpp work?
            </button>
            <button
              onClick={() => handleSendMessage('What is the Clean Architecture of PranAI?')}
              className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg whitespace-nowrap"
            >
              ⚙️ Explain Clean Architecture
            </button>
            <button
              onClick={() => handleSendMessage('Why use GGUF Q4_K_M quantization?')}
              className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg whitespace-nowrap"
            >
              🧠 Why Q4_K_M Quantization?
            </button>
          </div>

          {/* Input Bar */}
          <div className="flex space-x-2">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type prompt for local llama.cpp..."
              disabled={isGenerating}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
            />
            {isGenerating ? (
              <button
                onClick={handleStop}
                className="px-5 py-3 bg-rose-500 text-slate-950 font-bold rounded-xl text-xs sm:text-sm flex items-center space-x-1 hover:bg-rose-400"
              >
                <Square className="w-4 h-4" /> <span>Stop</span>
              </button>
            ) : (
              <button
                onClick={() => handleSendMessage()}
                disabled={!promptInput.trim()}
                className="px-5 py-3 bg-cyan-500 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-xs sm:text-sm flex items-center space-x-1 hover:bg-cyan-400 shadow-lg shadow-cyan-500/20"
              >
                <Send className="w-4 h-4" /> <span>Run</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
