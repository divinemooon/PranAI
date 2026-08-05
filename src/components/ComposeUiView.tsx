import React, { useState } from 'react';
import { CODE_SNIPPETS } from '../data/architectureData';
import { Layout, Check, Copy, FileCode, Sparkles, Smartphone, ShieldCheck } from 'lucide-react';

export const ComposeUiView: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(CODE_SNIPPETS.compose_chat.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="flex items-center space-x-3 text-sky-400 text-xs font-mono font-semibold tracking-wider uppercase mb-2">
          <Layout className="w-4 h-4" /> Section 5: UI/UX (Jetpack Compose Optimizations)
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
          High-Frequency Token Streaming with Jetpack Compose
        </h1>
        <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Streaming LLM tokens emit updates every 30-100 milliseconds (up to 30 tokens/sec). Without strict Jetpack Compose optimization, high-frequency state changes cause severe frame drops and jank.
        </p>
      </div>

      {/* Optimizations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mb-4">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-100 text-base mb-2">Unique Message Item Keys</h3>
          <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-950 p-2 rounded border border-slate-800 mb-3">
            items(items = messages, key = &#123; it.id &#125;)
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
            <li>Assigns stable UUID keys to every chat bubble.</li>
            <li>Prevents Compose from recomposing historical chat bubbles when the newest message receives new tokens.</li>
          </ul>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
            <Smartphone className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-100 text-base mb-2">Smart Auto-Scroll</h3>
          <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-950 p-2 rounded border border-slate-800 mb-3">
            LaunchedEffect(messages.lastOrNull()?.text)
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
            <li>Triggers smooth scroll only when streaming text lengthens.</li>
            <li>Keeps the bottom streaming bubble visible in real-time.</li>
          </ul>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-100 text-base mb-2">State Hoisting in ViewModel</h3>
          <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-950 p-2 rounded border border-slate-800 mb-3">
            val uiState: StateFlow&lt;ChatUiState&gt;
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
            <li>Mutates message text immutably inside ViewModel.</li>
            <li>Keeps UI composables pure and effortlessly testable.</li>
          </ul>
        </div>
      </div>

      {/* Code Inspector */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
              <FileCode className="w-5 h-5 text-sky-400" />
              <span>ChatScreen.kt Implementation</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">app/src/main/java/ai/pran/ui/ChatScreen.kt</p>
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
          <pre>{CODE_SNIPPETS.compose_chat.code}</pre>
        </div>
      </div>
    </div>
  );
};
