import React, { useState } from 'react';
import { NavTab } from './types';
import { Navbar } from './components/Navbar';
import { ArchitectureView } from './components/ArchitectureView';
import { JniCodeView } from './components/JniCodeView';
import { DownloadView } from './components/DownloadView';
import { InferenceFlowView } from './components/InferenceFlowView';
import { ComposeUiView } from './components/ComposeUiView';
import { MemoryThermalView } from './components/MemoryThermalView';
import { LivePlayground } from './components/LivePlayground';
import { ApkGuideView } from './components/ApkGuideView';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('architecture');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Header Navigation Bar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'architecture' && <ArchitectureView />}
        {activeTab === 'jni' && <JniCodeView />}
        {activeTab === 'downloads' && <DownloadView />}
        {activeTab === 'inference' && <InferenceFlowView />}
        {activeTab === 'compose' && <ComposeUiView />}
        {activeTab === 'memory-thermal' && <MemoryThermalView />}
        {activeTab === 'playground' && <LivePlayground />}
        {activeTab === 'apk-guide' && <ApkGuideView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-6 mt-16 text-center text-xs text-slate-500 font-mono">
        <p>PranAI Architecture & Technical Blueprint • Powered by llama.cpp Android NDK, Kotlin Coroutines, and Jetpack Compose</p>
      </footer>
    </div>
  );
}
