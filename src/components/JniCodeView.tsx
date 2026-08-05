import React, { useState } from 'react';
import { CODE_SNIPPETS } from '../data/architectureData';
import { Cpu, FileCode, Copy, Check, Terminal, Info, AlertTriangle } from 'lucide-react';

export const JniCodeView: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<'cmake' | 'jni_cpp' | 'kotlin_jni'>('cmake');
  const [copied, setCopied] = useState(false);

  const snippet = CODE_SNIPPETS[selectedTab];

  const handleCopy = () => {
    navigator.clipboard.writeText(snippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="flex items-center space-x-3 text-purple-400 text-xs font-mono font-semibold tracking-wider uppercase mb-2">
          <Cpu className="w-4 h-4" /> Section 2: C++ / JNI Integration (llama.cpp)
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
          Native Android NDK Compilation & C++ JNI Bridge
        </h1>
        <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          The core inference engine uses <code className="text-purple-300 font-mono">llama.cpp</code> compiled directly for Android’s <code className="text-cyan-300 font-mono">arm64-v8a</code> architecture via CMake and NDK r26+. A lightweight C++ JNI bridge handles native memory pointers and token sampling.
        </p>
      </div>

      {/* Code Inspector Tabs */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex space-x-2">
            <button
              onClick={() => setSelectedTab('cmake')}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold flex items-center space-x-2 transition-all ${
                selectedTab === 'cmake'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>CMakeLists.txt</span>
            </button>
            <button
              onClick={() => setSelectedTab('jni_cpp')}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold flex items-center space-x-2 transition-all ${
                selectedTab === 'jni_cpp'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>llama-bridge.cpp (JNI)</span>
            </button>
            <button
              onClick={() => setSelectedTab('kotlin_jni')}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold flex items-center space-x-2 transition-all ${
                selectedTab === 'kotlin_jni'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>LlamaEngine.kt</span>
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors border border-slate-700"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Snippet' : 'Copy Code'}</span>
          </button>
        </div>

        {/* Snippet Description Banner */}
        <div className="my-4 p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs sm:text-sm text-slate-300 flex items-start space-x-3">
          <Info className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-slate-100 font-mono mb-1">{snippet.filename}</div>
            <p>{snippet.description}</p>
          </div>
        </div>

        {/* Code View Block */}
        <div className="bg-slate-950 rounded-xl p-4 overflow-x-auto border border-slate-800/80 font-mono text-xs text-slate-200 leading-relaxed max-h-[550px] overflow-y-auto">
          <pre>{snippet.code}</pre>
        </div>
      </div>

      {/* Critical NDK Best Practices Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <h3 className="font-bold text-slate-100 text-base mb-3 flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <span>ARM64 CPU Target Flags (-march=armv8.2-a+fp16+dotprod)</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            Standard Android NDK builds target generic arm64-v8a without hardware matrix math extensions. By passing <code className="text-cyan-300 font-mono">+fp16+dotprod</code> in CMake:
          </p>
          <ul className="text-xs text-slate-400 space-y-2 list-disc list-inside">
            <li>Enables native 16-bit floating point hardware instructions.</li>
            <li>Accelerates 8-bit integer dot products (Q4_K_M & Q8_0 quantizations).</li>
            <li>Improves token generation velocity by up to <strong>2.5x to 4x</strong> on Snapdragon 8 Gen 1/2/3 and Dimensity SoCs.</li>
          </ul>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <h3 className="font-bold text-slate-100 text-base mb-3 flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span>Preventing JNI Pointer Memory Leaks</span>
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            Since Kotlin GC cannot track native C++ heap memory allocated by <code className="text-purple-300 font-mono">llama_load_model_from_file</code>:
          </p>
          <ul className="text-xs text-slate-400 space-y-2 list-disc list-inside">
            <li>The C++ pointer is cast to <code className="text-amber-300 font-mono">jlong</code> handle and stored in Kotlin.</li>
            <li>Always call <code className="text-purple-300 font-mono">nativeFreeModel(handle)</code> inside ViewModel’s <code className="text-cyan-300 font-mono">onCleared()</code> or Activity termination.</li>
            <li>Releasing JNI local references (<code className="text-cyan-300 font-mono">env-&gt;DeleteLocalRef</code>) inside the token loop prevents JNI local ref table overflow.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
