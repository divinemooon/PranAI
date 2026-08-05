import React, { useState, useEffect } from 'react';
import { CODE_SNIPPETS, SAMPLE_GGUF_MODELS } from '../data/architectureData';
import { Download, HardDrive, ShieldCheck, Play, Pause, RefreshCw, Copy, Check, FileCode } from 'lucide-react';

export const DownloadView: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState(SAMPLE_GGUF_MODELS[0]);
  const [isDownloading, setIsDownloading] = useState(false);
  const [progressMb, setProgressMb] = useState(0);
  const [downloadSpeed, setDownloadSpeed] = useState(0);
  const [copied, setCopied] = useState(false);

  const totalMb = selectedModel.sizeGb * 1024;

  useEffect(() => {
    let interval: any = null;
    if (isDownloading) {
      interval = setInterval(() => {
        setProgressMb((prev) => {
          const speed = Math.floor(Math.random() * 15) + 20; // 20 - 35 MB/s
          setDownloadSpeed(speed);
          const next = prev + speed;
          if (next >= totalMb) {
            setIsDownloading(false);
            setDownloadSpeed(0);
            return totalMb;
          }
          return next;
        });
      }, 500);
    } else {
      setDownloadSpeed(0);
    }
    return () => clearInterval(interval);
  }, [isDownloading, totalMb]);

  const handleToggleDownload = () => {
    if (progressMb >= totalMb) {
      setProgressMb(0);
    }
    setIsDownloading(!isDownloading);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(CODE_SNIPPETS.downloader_service.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const percent = Math.min(100, Math.round((progressMb / totalMb) * 100));

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="flex items-center space-x-3 text-emerald-400 text-xs font-mono font-semibold tracking-wider uppercase mb-2">
          <Download className="w-4 h-4" /> Section 3: Model Management & Reliable Storage
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
          Hugging Face GGUF Downloader & Storage Strategy
        </h1>
        <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          Downloading 2GB to 8GB GGUF models on mobile requires an un-killable <strong>Android Foreground Service</strong> using OkHttp Range headers to survive app backgrounding, network toggles, and OS Low Memory Kills (LMK).
        </p>
      </div>

      {/* Storage Strategy Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
            <HardDrive className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-100 text-base mb-2">App-Specific Scoped Storage</h3>
          <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-950 p-2 rounded border border-slate-800 mb-3">
            context.getExternalFilesDir("gguf_models")
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
            <li>Requires <strong>NO runtime permissions</strong> (<code className="text-emerald-300">READ_EXTERNAL_STORAGE</code> not needed).</li>
            <li>Direct POSIX path available for native C++ <code className="text-cyan-300">fopen()</code> and <code className="text-cyan-300">mmap()</code>.</li>
            <li>Stored on fast internal/SD flash storage.</li>
          </ul>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4">
            <Download className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-100 text-base mb-2">HTTP Range Resumability</h3>
          <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-950 p-2 rounded border border-slate-800 mb-3">
            Header: Range = bytes=downloadedBytes-
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
            <li>Uses <code className="text-cyan-300">RandomAccessFile.seek()</code> to append incoming chunks.</li>
            <li>If Wi-Fi drops at 3.5GB of 4.0GB, resumes right at 3.5GB without re-downloading.</li>
            <li>Prevents wasted user cellular data bandwidth.</li>
          </ul>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-100 text-base mb-2">Foreground Service Guarantee</h3>
          <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-950 p-2 rounded border border-slate-800 mb-3">
            startForeground(NOTIF_ID, notification)
          </p>
          <ul className="text-xs text-slate-400 space-y-1.5 list-disc list-inside">
            <li>Displays persistent ongoing progress notification to user.</li>
            <li>Raises process priority to FOREGROUND_SERVICE tier.</li>
            <li>Prevents Android OS Low Memory Killer from terminating process.</li>
          </ul>
        </div>
      </div>

      {/* Interactive HuggingFace Downloader Simulator */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-slate-100 mb-4 flex items-center space-x-2">
          <Download className="w-5 h-5 text-emerald-400" />
          <span>Interactive Hugging Face GGUF Downloader Simulator</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Model Selector */}
          <div className="space-y-3">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Select HuggingFace Model</label>
            <div className="space-y-2">
              {SAMPLE_GGUF_MODELS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelectedModel(m);
                    setIsDownloading(false);
                    setProgressMb(0);
                  }}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                    selectedModel.id === m.id
                      ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="font-bold text-slate-100 text-sm">{m.name}</div>
                  <div className="text-[11px] font-mono text-slate-400">{m.repo}</div>
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="bg-slate-900 border border-slate-700/60 px-2 py-0.5 rounded text-amber-300 font-mono">
                      {m.quantType}
                    </span>
                    <span className="text-slate-300 font-bold">{m.sizeGb} GB</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Download Status & Gauge */}
          <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-slate-400">Download Status</span>
                <span className={`text-xs font-mono px-2 py-0.5 rounded font-bold ${
                  isDownloading ? 'bg-emerald-950 text-emerald-400 border border-emerald-800 animate-pulse' : 'bg-slate-900 text-slate-400'
                }`}>
                  {isDownloading ? 'Downloading (Foreground Service)' : progressMb >= totalMb ? 'Download Completed' : 'Idle'}
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-100 mb-1">{selectedModel.name}</h3>
              <p className="text-xs text-slate-400 font-mono mb-6">{selectedModel.repo}</p>

              {/* Progress Bar */}
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">{progressMb.toFixed(0)} MB / {totalMb.toFixed(0)} MB</span>
                  <span className="text-emerald-400 font-bold">{percent}%</span>
                </div>
                <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300 rounded-full"
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-3 font-mono text-xs mb-6">
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <div className="text-slate-500 text-[10px]">Speed</div>
                  <div className="text-slate-200 font-bold text-sm mt-0.5">{downloadSpeed} MB/s</div>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <div className="text-slate-500 text-[10px]">Header</div>
                  <div className="text-cyan-400 font-bold text-sm mt-0.5">Range HTTP</div>
                </div>
                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <div className="text-slate-500 text-[10px]">Target File</div>
                  <div className="text-emerald-300 font-bold text-sm mt-0.5 font-mono truncate">model.gguf</div>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex space-x-3">
              <button
                onClick={handleToggleDownload}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center space-x-2 transition-all ${
                  isDownloading
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                    : 'bg-emerald-500 text-slate-950 font-extrabold hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
                }`}
              >
                {isDownloading ? (
                  <>
                    <Pause className="w-4 h-4" /> <span>Pause Download</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" /> <span>{progressMb >= totalMb ? 'Re-Download Model' : 'Start Resumable Download'}</span>
                  </>
                )}
              </button>
              <button
                onClick={() => setProgressMb(0)}
                className="px-4 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl text-slate-300 text-sm font-mono flex items-center justify-center"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Code Snippet Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-100 text-base flex items-center space-x-2">
            <FileCode className="w-4 h-4 text-emerald-400" />
            <span>ModelDownloadService.kt (Foreground Service)</span>
          </h3>
          <button
            onClick={handleCopyCode}
            className="flex items-center space-x-1 px-3 py-1 text-xs font-mono bg-slate-800 text-slate-300 rounded border border-slate-700 hover:bg-slate-700"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <div className="bg-slate-950 rounded-xl p-4 overflow-x-auto border border-slate-800/80 font-mono text-xs text-slate-200 max-h-96">
          <pre>{CODE_SNIPPETS.downloader_service.code}</pre>
        </div>
      </div>
    </div>
  );
};
