import React from 'react';
import { TECH_STACK } from '../data/architectureData';
import { Layers, ShieldCheck, Box, ArrowRight, Cpu, HardDrive, Smartphone, CheckCircle2 } from 'lucide-react';

export const ArchitectureView: React.FC = () => {
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Intro Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex items-center space-x-3 text-cyan-400 text-xs font-mono font-semibold tracking-wider uppercase mb-2">
          <Layers className="w-4 h-4" /> Section 1: Modern Android Architecture & Stack
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
          PranAI Production Clean Architecture & Tech Stack
        </h1>
        <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          To run heavy, multi-gigabyte GGUF models via native C++ (<code className="text-cyan-300 font-mono">llama.cpp</code>) on resource-constrained mobile hardware without OOM errors or UI stutter, PranAI employs a <strong>Unidirectional Data Flow (UDF) Clean Architecture</strong> with strict multi-threaded layer isolation.
        </p>
      </div>

      {/* Layer Diagram Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-slate-100 mb-6 flex items-center space-x-2">
          <Box className="w-5 h-5 text-cyan-400" />
          <span>Layered Data Flow & Thread Boundaries</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
          {/* Layer 1: UI */}
          <div className="bg-slate-950/80 border border-indigo-500/30 rounded-xl p-5 relative group hover:border-indigo-500/60 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono bg-indigo-950 text-indigo-300 border border-indigo-800 px-2 py-0.5 rounded">
                UI Layer (Main Thread)
              </span>
              <Smartphone className="w-4 h-4 text-indigo-400" />
            </div>
            <h3 className="font-bold text-slate-200 text-sm mb-2">Jetpack Compose UI</h3>
            <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
              <li>ChatScreen & ModelPicker</li>
              <li>derivedStateOf & StateHoisting</li>
              <li>Material3 Design Components</li>
            </ul>
          </div>

          {/* Arrow */}
          <div className="hidden md:flex items-center justify-center -mx-2 text-slate-600">
            <ArrowRight className="w-6 h-6 animate-pulse text-indigo-400" />
          </div>

          {/* Layer 2: Presentation & Domain */}
          <div className="bg-slate-950/80 border border-sky-500/30 rounded-xl p-5 relative group hover:border-sky-500/60 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono bg-sky-950 text-sky-300 border border-sky-800 px-2 py-0.5 rounded">
                ViewModel & UseCases
              </span>
              <ShieldCheck className="w-4 h-4 text-sky-400" />
            </div>
            <h3 className="font-bold text-slate-200 text-sm mb-2">Presentation / Domain</h3>
            <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
              <li>ChatViewModel (StateFlow)</li>
              <li>StreamInferenceUseCase</li>
              <li>DownloadModelUseCase</li>
            </ul>
          </div>

          {/* Arrow */}
          <div className="hidden md:flex items-center justify-center -mx-2 text-slate-600">
            <ArrowRight className="w-6 h-6 animate-pulse text-sky-400" />
          </div>

          {/* Layer 3: Data Repository */}
          <div className="bg-slate-950/80 border border-emerald-500/30 rounded-xl p-5 relative group hover:border-emerald-500/60 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded">
                Dedicated Worker Thread
              </span>
              <HardDrive className="w-4 h-4 text-emerald-400" />
            </div>
            <h3 className="font-bold text-slate-200 text-sm mb-2">Data & Service Layer</h3>
            <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
              <li>InferenceRepository</li>
              <li>Foreground Download Service</li>
              <li>Room Chat DB & DataStore</li>
            </ul>
          </div>

          {/* Arrow */}
          <div className="hidden md:flex items-center justify-center -mx-2 text-slate-600">
            <ArrowRight className="w-6 h-6 animate-pulse text-emerald-400" />
          </div>

          {/* Layer 4: Native JNI & llama.cpp */}
          <div className="bg-slate-950/80 border border-purple-500/30 rounded-xl p-5 relative group hover:border-purple-500/60 transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono bg-purple-950 text-purple-300 border border-purple-800 px-2 py-0.5 rounded">
                C++ NDK Engine
              </span>
              <Cpu className="w-4 h-4 text-purple-400" />
            </div>
            <h3 className="font-bold text-slate-200 text-sm mb-2">llama.cpp JNI Bridge</h3>
            <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
              <li>ARM64 NEON + OpenMP</li>
              <li>mmap / mlock RAM mapping</li>
              <li>llama_sampler token loop</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Recommended Multi-Module Structure */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-slate-100 mb-4 flex items-center space-x-2">
          <Box className="w-5 h-5 text-indigo-400" />
          <span>Recommended Multi-Module Gradle Project Layout</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div className="text-indigo-400 font-bold mb-1">:app</div>
            <p className="text-slate-400 text-[11px] font-sans">
              Main application entry point, Navigation graph, Dependency Injection setup with Hilt.
            </p>
          </div>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div className="text-purple-400 font-bold mb-1">:core:native</div>
            <p className="text-slate-400 text-[11px] font-sans">
              Contains CMakeLists.txt, JNI C++ code, llama.cpp submodule, and LlamaEngine.kt wrapper.
            </p>
          </div>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div className="text-emerald-400 font-bold mb-1">:core:model-manager</div>
            <p className="text-slate-400 text-[11px] font-sans">
              Hugging Face API scraper, OkHttp resumable downloads, Foreground Service, Scoped Storage.
            </p>
          </div>
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div className="text-sky-400 font-bold mb-1">:feature:chat</div>
            <p className="text-slate-400 text-[11px] font-sans">
              Jetpack Compose UI screens, ChatViewModel, streaming state holders, parameter settings dialog.
            </p>
          </div>
        </div>
      </div>

      {/* Modern Android Tech Stack Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-slate-100 mb-6 flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>Complete Required Technical Libraries & Rationale</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-xs uppercase bg-slate-950/60">
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Library / Tool</th>
                <th className="py-3 px-4">Purpose</th>
                <th className="py-3 px-4">Architectural Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {TECH_STACK.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-4 font-semibold text-cyan-300">{item.category}</td>
                  <td className="py-3 px-4 font-mono text-slate-100 bg-slate-950/30">{item.library}</td>
                  <td className="py-3 px-4">{item.purpose}</td>
                  <td className="py-3 px-4 text-slate-400 leading-snug">{item.rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
