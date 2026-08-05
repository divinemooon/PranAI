import React, { useState } from 'react';
import { CODE_SNIPPETS } from '../data/architectureData';
import { Zap, AlertTriangle, Cpu, HardDrive, ShieldAlert, Check, Copy, FileCode, Calculator } from 'lucide-react';

export const MemoryThermalView: React.FC = () => {
  // RAM Calculator State
  const [paramsB, setParamsB] = useState<number>(3.2); // Billions
  const [quant, setQuant] = useState<'Q2_K' | 'Q4_K_M' | 'Q5_K_M' | 'Q8_0' | 'FP16'>('Q4_K_M');
  const [ctxSize, setCtxSize] = useState<number>(4096);
  const [deviceRamGb, setDeviceRamGb] = useState<number>(8);
  const [copied, setCopied] = useState(false);

  // Bytes per weight calculation based on quantization
  const bpwMap = {
    'Q2_K': 2.5,
    'Q4_K_M': 4.5,
    'Q5_K_M': 5.5,
    'Q8_0': 8.5,
    'FP16': 16.0
  };

  const bpw = bpwMap[quant];
  const modelWeightsGb = (paramsB * 1e9 * (bpw / 8.0)) / (1024 * 1024 * 1024);
  
  // KV Cache calculation: 2 * n_layers * n_heads_kv * d_head * ctxSize * 2 bytes
  // Simplified approximation: ~ 0.5 MB per 1024 context per 1B params
  const kvCacheGb = (paramsB * (ctxSize / 1024.0) * 0.12) / 1024.0;
  
  const totalRamNeededGb = modelWeightsGb + kvCacheGb + 0.8; // 0.8GB overhead for Android OS & App
  const isOomRisk = totalRamNeededGb > deviceRamGb * 0.75; // Android LMK triggers around 75-80% RAM pressure

  const handleCopy = () => {
    navigator.clipboard.writeText(CODE_SNIPPETS.thermal_memory.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="flex items-center space-x-3 text-amber-400 text-xs font-mono font-semibold tracking-wider uppercase mb-2">
          <Zap className="w-4 h-4" /> Section 6: Memory & Thermal Throttling Strategies
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
          Android RAM Allocation & SoC Thermal Mitigation
        </h1>
        <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Running LLMs on mobile requires aggressive memory management to avoid Android’s Low Memory Killer (LMK) and dynamic thread tuning to prevent SoC thermal throttling.
        </p>
      </div>

      {/* Interactive RAM Calculator */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-slate-100 mb-4 flex items-center space-x-2">
          <Calculator className="w-5 h-5 text-amber-400" />
          <span>Interactive On-Device RAM & KV Cache Estimator</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Inputs */}
          <div className="space-y-4 bg-slate-950 p-5 rounded-xl border border-slate-800">
            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1.5">Model Parameters: {paramsB}B</label>
              <input
                type="range"
                min={1}
                max={14}
                step={0.5}
                value={paramsB}
                onChange={(e) => setParamsB(parseFloat(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1.5">Quantization Type</label>
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                {(['Q2_K', 'Q4_K_M', 'Q5_K_M', 'Q8_0', 'FP16'] as const).map((q) => (
                  <button
                    key={q}
                    onClick={() => setQuant(q)}
                    className={`py-1.5 px-2 rounded border text-center transition-all ${
                      quant === q
                        ? 'bg-amber-950/80 border-amber-500 text-amber-200 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1.5">Context Window Size: {ctxSize} tokens</label>
              <select
                value={ctxSize}
                onChange={(e) => setCtxSize(parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-lg p-2.5 font-mono"
              >
                <option value={2048}>2048 Tokens</option>
                <option value={4096}>4096 Tokens</option>
                <option value={8192}>8192 Tokens</option>
                <option value={16384}>16384 Tokens</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-mono text-slate-400 block mb-1.5">Device Total Physical RAM: {deviceRamGb} GB</label>
              <div className="grid grid-cols-4 gap-2 text-xs font-mono">
                {[4, 6, 8, 12, 16].map((ram) => (
                  <button
                    key={ram}
                    onClick={() => setDeviceRamGb(ram)}
                    className={`py-1.5 rounded border text-center font-bold ${
                      deviceRamGb === ram
                        ? 'bg-cyan-950/80 border-cyan-500 text-cyan-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    {ram} GB
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results Output */}
          <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">RAM Footprint Estimation</span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold border flex items-center space-x-1 ${
                  isOomRisk
                    ? 'bg-rose-950 text-rose-300 border-rose-800 animate-pulse'
                    : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                }`}>
                  {isOomRisk ? (
                    <>
                      <ShieldAlert className="w-3.5 h-3.5" /> <span>High LMK OOM Risk!</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" /> <span>Safe For Mobile RAM</span>
                    </>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-400 font-mono">Model Weights</div>
                  <div className="text-xl font-bold text-slate-100 font-mono mt-1">{modelWeightsGb.toFixed(2)} GB</div>
                </div>
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-400 font-mono">KV Cache Allocation</div>
                  <div className="text-xl font-bold text-cyan-300 font-mono mt-1">{kvCacheGb.toFixed(2)} GB</div>
                </div>
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-400 font-mono">Total Est. Peak RAM</div>
                  <div className={`text-xl font-bold font-mono mt-1 ${isOomRisk ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {totalRamNeededGb.toFixed(2)} GB
                  </div>
                </div>
              </div>

              {/* Progress gauge vs total device RAM */}
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Memory Pressure ({totalRamNeededGb.toFixed(1)} GB / {deviceRamGb} GB)</span>
                  <span className="text-slate-300 font-bold">{Math.round((totalRamNeededGb / deviceRamGb) * 100)}%</span>
                </div>
                <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isOomRisk ? 'bg-rose-500' : 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                    }`}
                    style={{ width: `${Math.min(100, (totalRamNeededGb / deviceRamGb) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed font-mono bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              💡 Recommendation: For {deviceRamGb}GB RAM devices, prefer <strong>{paramsB > 5 ? 'Q4_K_M 3B-7B' : 'Q4_K_M 3B'}</strong> models with <strong>mmap = true</strong>. <code className="text-cyan-300">mmap</code> allows the Android kernel to dynamically page out model weights under memory pressure instead of hard crashing.
            </p>
          </div>
        </div>
      </div>

      {/* Strategies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4">
            <HardDrive className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-100 text-base mb-2">mmap vs mlock Strategy</h3>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            Always set <code className="text-cyan-300 font-mono">use_mmap = true</code> and <code className="text-rose-300 font-mono">use_mlock = false</code> on mobile.
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
            <li><code className="text-cyan-300 font-mono">mmap</code> maps file directly into virtual address space without loading entire file into physical RAM immediately.</li>
            <li><code className="text-rose-300 font-mono">mlock</code> forces pages to lock in RAM, triggering immediate LMK process termination.</li>
          </ul>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-4">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-100 text-base mb-2">TrimMemory & LMK Hooks</h3>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            Implement <code className="text-cyan-300 font-mono">ComponentCallbacks2.onTrimMemory</code> in your Application or Service.
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
            <li>Upon <code className="text-amber-300 font-mono">TRIM_MEMORY_RUNNING_CRITICAL</code>, immediately call <code className="text-purple-300 font-mono">llama_free</code>.</li>
            <li>Gracefully unloads native heap before the OS sends SIGKILL.</li>
          </ul>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-100 text-base mb-2">SoC Thermal Throttling</h3>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            Do not use all CPU cores (e.g. 8 threads). Mobile SoCs have big.LITTLE core topologies.
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
            <li>Set thread count equal to <strong>Performance Cores only</strong> (usually 3 or 4).</li>
            <li>Listen to <code className="text-cyan-300 font-mono">OnThermalStatusChangedListener</code> to drop threads dynamically when device heats up.</li>
          </ul>
        </div>
      </div>

      {/* Code Inspector */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
              <FileCode className="w-5 h-5 text-amber-400" />
              <span>ThermalAndMemoryManager.kt Implementation</span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">app/src/main/java/ai/pran/system/ThermalAndMemoryManager.kt</p>
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center space-x-1 px-3 py-1 text-xs font-mono bg-slate-800 text-slate-300 rounded border border-slate-700 hover:bg-slate-700"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <div className="bg-slate-950 rounded-xl p-4 overflow-x-auto border border-slate-800/80 font-mono text-xs text-slate-200 max-h-[450px]">
          <pre>{CODE_SNIPPETS.thermal_memory.code}</pre>
        </div>
      </div>
    </div>
  );
};
