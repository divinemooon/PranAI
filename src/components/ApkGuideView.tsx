import React, { useState } from 'react';
import { Smartphone, Download, Terminal, Check, Copy, FileCode, Layers, ArrowRight, ExternalLink } from 'lucide-react';

export const ApkGuideView: React.FC = () => {
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const gradleAppContent = `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.hilt.android)
    kotlin("kapt")
}

android {
    namespace = "ai.pran"
    compileSdk = 35

    defaultConfig {
        applicationId = "ai.pran"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        
        // Target modern ARM64 devices for llama.cpp FP16/DotProd performance
        ndk {
            abiFilters.addAll(setOf("arm64-v8a"))
        }

        externalNativeBuild {
            cmake {
                arguments("-DANDROID_STL=c++_shared", "-DPRAN_AI_ENABLE_VULKAN=OFF")
                cFlags("-O3", "-DNDEBUG")
                cppFlags("-std=c++17", "-O3")
            }
        }
    }

    externalNativeBuild {
        cmake {
            path = file("src/main/cpp/CMakeLists.txt")
            version = "3.22.1"
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.getByName("debug") // Change to release keystore for production
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    // Jetpack Compose & Material 3
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.lifecycle.viewmodel.compose)

    // Coroutines & Lifecycle
    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.androidx.lifecycle.runtime.ktx)

    // Networking (OkHttp for Hugging Face downloads)
    implementation(libs.okhttp)

    // Dependency Injection (Hilt)
    implementation(libs.hilt.android)
    kapt(libs.hilt.compiler)

    // Room Database & DataStore
    implementation(libs.androidx.room.runtime)
    implementation(libs.androidx.room.ktx)
    kapt(libs.androidx.room.compiler)
    implementation(libs.androidx.datastore.preferences)
}`;

  const manifestContent = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Network access for Hugging Face GGUF downloading -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

    <!-- Foreground Service permissions for un-killable background downloads -->
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_DATA_SYNC" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <!-- High Performance CPU / Power Locks during llama.cpp inference -->
    <uses-permission android:name="android.permission.WAKE_LOCK" />

    <application
        android:name=".PranAiApplication"
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="PranAI"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.PranAI"
        tools:targetApi="35">

        <!-- Main Chat Activity -->
        <activity
            android:name=".ui.MainActivity"
            android:exported="true"
            android:theme="@style/Theme.PranAI"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Foreground Service for Model Downloader -->
        <service
            android:name=".service.ModelDownloadService"
            android:foregroundServiceType="dataSync"
            android:exported="false" />

    </application>

</manifest>`;

  const copyToClipboard = (code: string, label: string) => {
    navigator.clipboard.writeText(code);
    setCopiedFile(label);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-2">
          <div className="flex items-center space-x-3 text-cyan-400 text-xs font-mono font-semibold tracking-wider uppercase">
            <Smartphone className="w-4 h-4" /> Native Android APK Build Guide
          </div>
          <div className="flex items-center space-x-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono px-3 py-1 rounded-full">
            <span>Requires Android Studio / NDK to compile binary .apk</span>
          </div>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
          Compiling PranAI into a Real Android APK (.apk)
        </h1>
        <p className="mt-3 text-slate-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          <strong>Why the earlier file was a placeholder (1.6 KB):</strong> Compiling an installable Android APK requires an actual Android SDK compiler (<code className="text-cyan-300 font-mono">aapt2</code>, <code className="text-cyan-300 font-mono">d8</code> DEX bytecoder, <code className="text-cyan-300 font-mono">apksigner</code>) and Android NDK C++ cross-compilers (<code className="text-purple-300 font-mono">clang++</code> for ARM64 v8a). Because this web sandbox environment is a Node.js/Vite web server, real Android APK binaries cannot be compiled inside the browser server.
        </p>

        {/* Build Artifact Card & Explanatory Banner */}
        <div className="mt-6 bg-slate-950/80 border border-slate-800 rounded-xl p-5 font-mono text-xs text-slate-300 space-y-4">
          <div className="flex items-center space-x-2 text-amber-400 font-bold font-sans text-sm">
            <span>⚡ How to get a fully working, installable 40MB+ APK on your phone:</span>
          </div>

          <div className="bg-slate-900/90 rounded-lg p-4 border border-slate-800 text-[13px] text-slate-300 font-sans leading-relaxed space-y-2">
            <ol className="list-decimal list-inside space-y-2 text-slate-200">
              <li>
                <strong className="text-cyan-400">Export the Project:</strong> Click <strong>Settings (⚙️ top-right of AI Studio)</strong> &rarr; select <strong>"Export as ZIP"</strong> or <strong>"Export to GitHub"</strong>.
              </li>
              <li>
                <strong className="text-purple-300">Open in Android Studio:</strong> Extract the ZIP on your computer and open the project in <strong className="text-slate-100">Android Studio Ladybug or Jellyfish</strong>.
              </li>
              <li>
                <strong className="text-emerald-400">Build Real APK:</strong> Select <strong className="text-emerald-300 font-mono">Build &gt; Build APK(s)</strong> or run <code className="text-emerald-300 font-mono">./gradlew assembleDebug</code> in terminal. Android Studio will compile the full 40MB+ native binary <code className="text-emerald-300 font-mono">PranAI.apk</code> and install it on your physical phone!
              </li>
            </ol>
          </div>
        </div>
      </div>

      {/* Step-by-Step Build Pipeline Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 relative">
          <div className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-400 font-bold font-mono text-sm flex items-center justify-center mb-4 border border-cyan-500/40">
            1
          </div>
          <h3 className="font-bold text-slate-100 text-base mb-2">Clone llama.cpp Submodule</h3>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            In your local Android project root, add <code className="text-purple-300 font-mono">llama.cpp</code> inside <code className="text-cyan-300 font-mono">app/src/main/cpp/</code>:
          </p>
          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 font-mono text-[11px] text-cyan-300 overflow-x-auto">
            cd app/src/main/cpp<br />
            git clone https://github.com/ggerganov/llama.cpp.git
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 relative">
          <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 font-bold font-mono text-sm flex items-center justify-center mb-4 border border-purple-500/40">
            2
          </div>
          <h3 className="font-bold text-slate-100 text-base mb-2">Copy Code Snippets</h3>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            Copy the 7 core components provided in this interactive blueprint into your local project files:
          </p>
          <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
            <li><code className="text-slate-200 font-mono">CMakeLists.txt</code> & <code className="text-slate-200 font-mono">llama-bridge.cpp</code></li>
            <li><code className="text-slate-200 font-mono">LlamaEngine.kt</code> & <code className="text-slate-200 font-mono">InferenceRepository.kt</code></li>
            <li><code className="text-slate-200 font-mono">ModelDownloadService.kt</code></li>
            <li><code className="text-slate-200 font-mono">ChatScreen.kt</code></li>
          </ul>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 relative">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 font-bold font-mono text-sm flex items-center justify-center mb-4 border border-emerald-500/40">
            3
          </div>
          <h3 className="font-bold text-slate-100 text-base mb-2">Build APK via Gradle</h3>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            Open Android Studio or run Gradle directly from terminal to compile native C++ and generate APK:
          </p>
          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 font-mono text-[11px] text-emerald-300 overflow-x-auto">
            ./gradlew assembleDebug<br />
            # APK output at:<br />
            # app/build/outputs/apk/debug/app-debug.apk
          </div>
        </div>
      </div>

      {/* Gradle Build File Copy Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <FileCode className="w-5 h-5 text-cyan-400" />
            <span>app/build.gradle.kts (Android Module Configuration)</span>
          </h2>
          <button
            onClick={() => copyToClipboard(gradleAppContent, 'gradle')}
            className="flex items-center space-x-1 px-3 py-1 text-xs font-mono bg-slate-800 text-slate-300 rounded border border-slate-700 hover:bg-slate-700"
          >
            {copiedFile === 'gradle' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedFile === 'gradle' ? 'Copied' : 'Copy File'}</span>
          </button>
        </div>
        <div className="bg-slate-950 rounded-xl p-4 overflow-x-auto border border-slate-800 font-mono text-xs text-slate-200 max-h-96">
          <pre>{gradleAppContent}</pre>
        </div>
      </div>

      {/* Manifest File Copy Section */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-100 flex items-center space-x-2">
            <FileCode className="w-5 h-5 text-purple-400" />
            <span>app/src/main/AndroidManifest.xml</span>
          </h2>
          <button
            onClick={() => copyToClipboard(manifestContent, 'manifest')}
            className="flex items-center space-x-1 px-3 py-1 text-xs font-mono bg-slate-800 text-slate-300 rounded border border-slate-700 hover:bg-slate-700"
          >
            {copiedFile === 'manifest' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedFile === 'manifest' ? 'Copied' : 'Copy File'}</span>
          </button>
        </div>
        <div className="bg-slate-950 rounded-xl p-4 overflow-x-auto border border-slate-800 font-mono text-xs text-slate-200 max-h-96">
          <pre>{manifestContent}</pre>
        </div>
      </div>
    </div>
  );
};
