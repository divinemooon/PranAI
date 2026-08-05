import React, { useState } from 'react';
import { CODE_SNIPPETS } from '../data/architectureData';
import { Workflow, Cpu, Zap, Copy, Check, FileCode, AlertCircle, RefreshCw } from 'lucide-react';

export const InferenceFlowView: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(CODE_SNIPPETS.coroutine_repo.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="flex items-center space-x-3 text-cyan-400 text-xs font-mono font-semibold tracking-wider uppercase mb-2">
          <Workflow className="w-4 h-4" /> Section 4: Inference & Threading (The "Backend")
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
          Non-Blocking Thread Isolation & Kotlin Coroutine Flow Stream
        </h1>
        <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          The <code className="text-purple-300 font-mono">llama.cpp</code> token generation loop is CPU-bound and execution blocks until generation finishes. To keep Android UI running smoothly at 120 FPS, native calls are strictly isolated on a dedicated single-threaded dispatcher and streamed via <code className="text-cyan-300 font-mono">callbackFlow</code>.
        </p>
      </div>

      {/* Threading Architecture Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <h3 className="font-bold text-slate-100 text-base mb-3 flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <span>Dedicated Single-Thread Dispatcher</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            Never use standard <code className="text-amber-300 font-mono">Dispatchers.IO</code> directly for C++ llama.cpp handles. Standard IO thread pools share background threads across network requests and disk reads.
          </p>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-xs text-cyan-300 mb-3">
            JavaExecutors.newSingleThreadExecutor().asCoroutineDispatcher()
          </div>
          <ul className="text-xs text-slate-400 space-y-2 list-disc list-inside">
            <li>Guarantees strictly sequential native calls to prevent C++ state race conditions.</li>
            <li>Assigns <code className="text-emerald-300 font-mono">Thread.MAX_PRIORITY</code> to maximize SoC CPU core allocation during inference.</li>
          </ul>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <h3 className="font-bold text-slate-100 text-base mb-3 flex items-center space-x-2">
            <Zap className="w-5 h-5 text-purple-400" />
            <span>Callback Flow & Backpressure Control</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            Emitting individual tokens from JNI callbacks back into Kotlin requires non-blocking flow synchronization:
          </p>
          <ul className="text-xs text-slate-400 space-y-2 list-disc list-inside">
            <li><code className="text-cyan-300 font-mono">trySend(token)</code> emits tokens without blocking the native C++ thread loop.</li>
            <li>If collector cancels (e.g., user hits "Stop Generation"), <code className="text-amber-300 font-mono">trySend</code> returns false, signaling JNI to break token loop.</li>
            <li><code className="text-purple-300 font-mono">awaitClose</code> cleans up native callbacks safely upon channel cancellation.</li>
          </ul>
        </div>
      </div>

      {/* Code Viewer */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
              <FileCode className="w-5 h-5 text-cyan-400" />
              <span>InferenceRepository.kt Implementation</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">app/src/main/java/ai/pran/data/InferenceRepository.kt</p>
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center space-x-1 px-3 py-1 text-xs font-mono bg-slate-800 text-slate-300 rounded border border-slate-700 hover:bg-slate-700"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <div className="bg-slate-950 rounded-xl p-4 overflow-x-auto border border-slate-800/80 font-mono text-xs text-slate-200 max-h-[500px]">
          <pre>{CODE_SNIPPETS.coroutine_repo.code}</pre>
        </div>
      </div>

      {/* KV Cache Optimization Highlight */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex items-start space-x-4">
        <AlertCircle className="w-6 h-6 text-amber-400 shrink-0 mt-1" />
        <div className="text-xs sm:text-sm text-slate-300 space-y-2">
          <h4 className="font-bold text-slate-100 text-base">Key-Value (KV) Cache Memory Reuse & Context Window Management</h4>
          <p className="leading-relaxed">
            In multi-turn chat sessions, re-evaluating the full system prompt and chat history on every user message is extremely slow.
            To avoid this, <code className="text-cyan-300 font-mono">llama.cpp</code> retains past tokens in its KV cache inside C++ memory. When a new turn starts, PranAI passes only the newest user prompt tokens starting from the previous KV offset, achieving fast prompt processing speeds.
          </p>
        </div>
      </div>
    </div>
  );
};
