import React from 'react';
import { NavTab } from '../types';
import { 
  Layers, 
  Cpu, 
  Download, 
  Workflow, 
  Layout, 
  Zap, 
  Play,
  Smartphone
} from 'lucide-react';

interface NavbarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const tabs: { id: NavTab; label: string; icon: React.ReactNode; num: string }[] = [
    { id: 'architecture', label: 'Architecture', icon: <Layers className="w-4 h-4" />, num: '1' },
    { id: 'jni', label: 'C++ / JNI NDK', icon: <Cpu className="w-4 h-4" />, num: '2' },
    { id: 'downloads', label: 'Model Storage', icon: <Download className="w-4 h-4" />, num: '3' },
    { id: 'inference', label: 'Inference & Flow', icon: <Workflow className="w-4 h-4" />, num: '4' },
    { id: 'compose', label: 'Compose UI', icon: <Layout className="w-4 h-4" />, num: '5' },
    { id: 'memory-thermal', label: 'RAM & Thermal', icon: <Zap className="w-4 h-4" />, num: '6' },
    { id: 'playground', label: 'Live Sandbox', icon: <Play className="w-4 h-4" />, num: 'Demo' },
    { id: 'apk-guide', label: 'Build APK Guide', icon: <Smartphone className="w-4 h-4" />, num: 'APK' }
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-600 p-0.5 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
                  PranAI
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/50 font-mono">
                  llama.cpp NDK
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                On-Device GGUF Mobile AI Architecture Blueprint
              </p>
            </div>
          </div>

          {/* Device Profile Badge */}
          <div className="hidden lg:flex items-center space-x-3 text-xs bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700/60 font-mono">
            <span className="flex items-center text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping mr-1.5"></span>
              ARM64-v8a NEON
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-300">OpenMP 4-Thread</span>
            <span className="text-slate-500">|</span>
            <span className="text-amber-300">GGUF Q4_K_M</span>
          </div>
        </div>

        {/* Tab Strip */}
        <div className="flex space-x-1 overflow-x-auto pb-2 pt-1 no-scrollbar border-t border-slate-800/50">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 whitespace-nowrap ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  isActive ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                }`}>
                  {tab.num}
                </span>
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
