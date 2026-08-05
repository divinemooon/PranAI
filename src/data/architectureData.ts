import { CodeSnippet, TechStackItem, GgufModelSpec } from '../types';

export const TECH_STACK: TechStackItem[] = [
  {
    category: 'UI Layer',
    library: 'Jetpack Compose + Material 3',
    purpose: 'Declarative, responsive UI with rapid state updates',
    rationale: 'Supports high-frequency token updates with derivedStateOf and minimal recompositions.'
  },
  {
    category: 'Architecture',
    library: 'Clean Architecture + MVVM + UDF',
    purpose: 'Layered separation of concerns and Unidirectional Data Flow',
    rationale: 'Decouples UI state from native C++ inference engine lifecycle and storage operations.'
  },
  {
    category: 'Native Engine',
    library: 'llama.cpp via C++17 / NDK r26+',
    purpose: 'On-device C++ GGUF inference engine',
    rationale: 'Utilizes ARM NEON, DotProduct, FP16 instructions, OpenMP multi-threading, and optional Vulkan GPU offload.'
  },
  {
    category: 'Async & Concurrency',
    library: 'Kotlin Coroutines + Flow (Channels / callbackFlow)',
    purpose: 'Non-blocking thread isolation for JNI token emission',
    rationale: 'Runs heavy loops on dedicated single-thread dispatchers off the Main thread without UI jank.'
  },
  {
    category: 'Background Tasks',
    library: 'Android Foreground Services + WorkManager',
    purpose: 'Reliable multi-GB model downloading & background inference',
    rationale: 'Prevents OS process termination during multi-hour downloads or lengthy generation jobs.'
  },
  {
    category: 'Networking',
    library: 'OkHttp 4.x / Ktor Client',
    purpose: 'Resumable HTTP Range-based downloading from Hugging Face',
    rationale: 'Supports multi-part downloads, chunked file writing, and download resume upon connectivity loss.'
  },
  {
    category: 'Database / Storage',
    library: 'Room DB + Preferences DataStore + App-specific Storage',
    purpose: 'Model metadata, chat histories, settings & GGUF file paths',
    rationale: 'Fast SQLite query speeds for chat logs, secure path management without runtime permissions in app-specific storage.'
  },
  {
    category: 'Dependency Injection',
    library: 'Hilt / Koin',
    purpose: 'Dependency lifetime management',
    rationale: 'Manages singletons for Native Llama Engine instances, Repositories, and Foreground Services.'
  }
];

export const CODE_SNIPPETS: Record<string, CodeSnippet> = {
  cmake: {
    id: 'cmake',
    title: '1. CMakeLists.txt (Android NDK Compilation for llama.cpp)',
    filename: 'app/src/main/cpp/CMakeLists.txt',
    language: 'cmake',
    description: 'Configures native build flags for ARM64 (NEON, FP16, Dot Product), OpenMP multi-threading, and builds the llama-bridge shared library.',
    code: `cmake_minimum_required(VERSION 3.22.1)
project(pran_ai_native CXX C)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Configure llama.cpp options before adding subdirectory
set(LLAMA_BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_TESTS OFF CACHE BOOL "" FORCE)
set(LLAMA_BUILD_SERVER OFF CACHE BOOL "" FORCE)

# Enable ARM NEON & ARMv8.2-A optimizations for modern Android SoCs (Snapdragon / Tensor / Dimensity)
if(ANDROID_ABI STREQUAL "arm64-v8a")
    add_compile_options(-march=armv8.2-a+fp16+dotprod)
    message(STATUS "Enabled ARM64 FP16 & DotProduct instructions")
endif()

# Enable OpenMP for efficient CPU multi-threading
find_package(OpenMP REQUIRED)
if(OpenMP_CXX_FOUND)
    set(CMAKE_CXX_FLAGS "\${CMAKE_CXX_FLAGS} \${OpenMP_CXX_FLAGS}")
endif()

# Optional: Enable Vulkan backend for GPU acceleration
option(PRAN_AI_ENABLE_VULKAN "Enable Vulkan GPU backend" OFF)
if(PRAN_AI_ENABLE_VULKAN)
    find_package(Vulkan REQUIRED)
    add_definitions(-DGGML_USE_VULKAN)
endif()

# Add llama.cpp sub-directory (cloned as git submodule)
add_subdirectory(llama.cpp)

# Define JNI wrapper target
add_library(
    llama-bridge
    SHARED
    llama-bridge.cpp
)

# Link JNI dependencies: android log, llama.cpp core, OpenMP
find_library(log-lib log)

target_link_libraries(
    llama-bridge
    PUBLIC
    llama
    ggml
    \${log-lib}
    OpenMP::OpenMP_CXX
)
`
  },

  jni_cpp: {
    id: 'jni_cpp',
    title: '2. JNI C++ Wrapper (llama-bridge.cpp)',
    filename: 'app/src/main/cpp/llama-bridge.cpp',
    language: 'cpp',
    description: 'C++ JNI implementation managing model initialization, context creation, token sampling loop, and callback execution back to Kotlin.',
    code: `#include <jni.h>
#include <string>
#include <android/log.h>
#include <thread>
#include "llama.h"

#define TAG "PranAI_JNI"
#define LOGI(...) __android_log_print(ANDROID_LOG_INFO, TAG, __VA_ARGS__)
#define LOGE(...) __android_log_print(ANDROID_LOG_ERROR, TAG, __VA_ARGS__)

struct LlamaState {
    llama_model* model = nullptr;
    llama_context* ctx = nullptr;
    llama_sampler* smpl = nullptr;
};

// Global reference holder or dynamic mapping per instance
static LlamaState g_state;

extern "C" JNIEXPORT jlong JNICALL
Java_ai_pran_native_LlamaEngine_nativeInitModel(
    JNIEnv* env,
    jobject thiz,
    jstring model_path,
    jint n_ctx,
    jint n_threads,
    jboolean use_mmap,
    jboolean use_mlock) {

    const char* path = env->GetStringUTFChars(model_path, nullptr);
    LOGI("Initializing model from: %s", path);

    // Initialize llama backend once
    llama_backend_init();

    // Set model parameters
    llama_model_params model_params = llama_model_default_params();
    model_params.use_mmap = use_mmap;
    model_params.use_mlock = use_mlock;

    llama_model* model = llama_load_model_from_file(path, model_params);
    env->ReleaseStringUTFChars(model_path, path);

    if (!model) {
        LOGE("Failed to load model!");
        return 0;
    }

    // Set context parameters
    llama_context_params ctx_params = llama_context_default_params();
    ctx_params.n_ctx = n_ctx;
    ctx_params.n_threads = n_threads;
    ctx_params.n_threads_batch = n_threads;

    llama_context* ctx = llama_new_context_with_model(model, ctx_params);
    if (!ctx) {
        LOGE("Failed to create context!");
        llama_free_model(model);
        return 0;
    }

    LlamaState* state = new LlamaState();
    state->model = model;
    state->ctx = ctx;

    // Build default sampling chain (temperature + top_k)
    llama_sampler_chain_params sparams = llama_sampler_chain_default_params();
    state->smpl = llama_sampler_chain_init(sparams);
    llama_sampler_chain_add(state->smpl, llama_sampler_init_temp(0.7f));
    llama_sampler_chain_add(state->smpl, llama_sampler_init_top_k(40));
    llama_sampler_chain_add(state->smpl, llama_sampler_init_dist(LLAMA_DEFAULT_SEED));

    LOGI("Model successfully loaded into RAM/mmap!");
    return reinterpret_cast<jlong>(state);
}

extern "C" JNIEXPORT void JNICALL
Java_ai_pran_native_LlamaEngine_nativeStartInference(
    JNIEnv* env,
    jobject thiz,
    jlong handle,
    jstring prompt_str,
    jfloat temp,
    jint top_k,
    jobject token_callback) {

    LlamaState* state = reinterpret_cast<LlamaState*>(handle);
    if (!state || !state->ctx) return;

    const char* prompt = env->GetStringUTFChars(prompt_str, nullptr);
    
    // Get Java Callback method info
    jclass callback_class = env->GetObjectClass(token_callback);
    jmethodID on_token_method = env->GetMethodID(callback_class, "onTokenGenerated", "(Ljava/lang/String;)Z");

    // Tokenize input prompt
    const int n_prompt_max = strlen(prompt) + 128;
    std::vector<llama_token> tokens(n_prompt_max);
    int n_tokens = llama_tokenize(
        state->model, prompt, strlen(prompt), 
        tokens.data(), tokens.size(), true, true
    );
    tokens.resize(n_tokens);

    // Evaluate prompt batch
    llama_batch batch = llama_batch_get_one(tokens.data(), tokens.size());
    if (llama_decode(state->ctx, batch) != 0) {
        LOGE("Failed during prompt evaluation decode");
        env->ReleaseStringUTFChars(prompt_str, prompt);
        return;
    }

    // Token Generation Loop
    bool continue_generating = true;
    while (continue_generating) {
        // Sample next token
        llama_token new_token = llama_sampler_sample(state->smpl, state->ctx, -1);
        llama_sampler_accept(state->smpl, new_token);

        // Check EOS (End of Stream)
        if (llama_token_is_eog(state->model, new_token)) {
            break;
        }

        // Convert token to piece string
        char piece_buf[128] = {0};
        int n_chars = llama_token_to_piece(state->model, new_token, piece_buf, sizeof(piece_buf), 0, true);
        std::string piece_str(piece_buf, n_chars);

        // Invoke Kotlin callback
        jstring jpiece = env->NewStringUTF(piece_str.c_str());
        jboolean keep_going = env->CallBooleanMethod(token_callback, on_token_method, jpiece);
        env->DeleteLocalRef(jpiece);

        if (!keep_going) break;

        // Decode single token
        llama_batch next_batch = llama_batch_get_one(&new_token, 1);
        if (llama_decode(state->ctx, next_batch) != 0) {
            break;
        }
    }

    env->ReleaseStringUTFChars(prompt_str, prompt);
}

extern "C" JNIEXPORT void JNICALL
Java_ai_pran_native_LlamaEngine_nativeFreeModel(JNIEnv* env, jobject thiz, jlong handle) {
    LlamaState* state = reinterpret_cast<LlamaState*>(handle);
    if (!state) return;

    if (state->smpl) llama_sampler_free(state->smpl);
    if (state->ctx) llama_free(state->ctx);
    if (state->model) llama_free_model(state->model);
    delete state;
    LOGI("Model native memory freed.");
}
`
  },

  kotlin_jni: {
    id: 'kotlin_jni',
    title: '3. Kotlin JNI Interface (LlamaEngine.kt)',
    filename: 'app/src/main/java/ai/pran/native/LlamaEngine.kt',
    language: 'kotlin',
    description: 'Kotlin class bridging JNI native functions, managing handle pointer, and defining token listener interface.',
    code: `package ai.pran.native

import android.util.Log

fun interface TokenCallback {
    /** @return true to continue inference, false to cancel generation */
    fun onTokenGenerated(token: String): Boolean
}

class LlamaEngine {
    private var nativeHandle: Long = 0L

    companion object {
        private const val TAG = "LlamaEngine"

        init {
            try {
                System.loadLibrary("llama-bridge")
                Log.i(TAG, "Native library 'llama-bridge' loaded successfully")
            } catch (e: UnsatisfiedLinkError) {
                Log.e(TAG, "Failed to load native library", e)
            }
        }
    }

    fun isLoaded(): Boolean = nativeHandle != 0L

    fun initialize(
        modelPath: String,
        contextSize: Int = 2048,
        threadCount: Int = 4,
        useMmap: Boolean = true,
        useMlock: Boolean = false
    ): Boolean {
        if (nativeHandle != 0L) {
            free()
        }
        nativeHandle = nativeInitModel(modelPath, contextSize, threadCount, useMmap, useMlock)
        return nativeHandle != 0L
    }

    fun generate(
        prompt: String,
        temperature: Float = 0.7f,
        topK: Int = 40,
        callback: TokenCallback
    ) {
        check(nativeHandle != 0L) { "Model is not initialized!" }
        nativeStartInference(nativeHandle, prompt, temperature, topK, callback)
    }

    fun free() {
        if (nativeHandle != 0L) {
            nativeFreeModel(nativeHandle)
            nativeHandle = 0L
        }
    }

    // Native functions matching JNI signatures
    private external fun nativeInitModel(
        modelPath: String,
        nCtx: Int,
        nThreads: Int,
        useMmap: Boolean,
        useMlock: Boolean
    ): Long

    private external fun nativeStartInference(
        handle: Long,
        prompt: String,
        temperature: Float,
        topK: Int,
        callback: TokenCallback
    )

    private external fun nativeFreeModel(handle: Long)
}
`
  },

  coroutine_repo: {
    id: 'coroutine_repo',
    title: '4. Thread Isolation & Flow Stream (InferenceRepository.kt)',
    filename: 'app/src/main/java/ai/pran/data/InferenceRepository.kt',
    language: 'kotlin',
    description: 'Isolates native C++ loop onto a single dedicated thread dispatcher and exposes cold Flow<String> streaming tokens to ViewModel.',
    code: `package ai.pran.data

import ai.pran.native.LlamaEngine
import ai.pran.native.TokenCallback
import kotlinx.coroutines.Executors
import kotlinx.coroutines.asCoroutineDispatcher
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.withContext
import java.util.concurrent.Executors as JavaExecutors
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class InferenceRepository @Inject constructor() {

    private val engine = LlamaEngine()

    // Dedicated single-thread dispatcher for native llama.cpp operations to prevent C++ thread races
    private val nativeInferenceDispatcher = JavaExecutors.newSingleThreadExecutor { runnable ->
        Thread(runnable, "PranAI-NativeInferenceWorker").apply {
            priority = Thread.MAX_PRIORITY // Give inference thread CPU priority
        }
    }.asCoroutineDispatcher()

    suspend fun loadModel(
        modelPath: String,
        contextSize: Int,
        threads: Int
    ): Result<Unit> = withContext(nativeInferenceDispatcher) {
        runCatching {
            val success = engine.initialize(modelPath, contextSize, threads)
            if (!success) error("Failed to initialize llama.cpp native handle")
        }
    }

    /**
     * Executes generation and streams tokens cleanly back to callers as a Kotlin Flow.
     */
    fun streamInference(
        prompt: String,
        temperature: Float = 0.7f,
        topK: Int = 40
    ): Flow<String> = callbackFlow {
        val callback = TokenCallback { token ->
            val sendResult = trySend(token)
            if (sendResult.isFailure) {
                // Flow collector was cancelled or backpressure occurred
                false
            } else {
                true // Keep generating
            }
        }

        try {
            engine.generate(prompt, temperature, topK, callback)
            close() // Signal stream completion when native loop finishes
        } catch (e: Exception) {
            close(e)
        }

        awaitClose {
            // Cleanup or cancellation hooks if collector drops
        }
    }.flowOn(nativeInferenceDispatcher)

    suspend fun unloadModel() = withContext(nativeInferenceDispatcher) {
        engine.free()
    }
}
`
  },

  downloader_service: {
    id: 'downloader_service',
    title: '5. Model Storage & Foreground Service Downloader',
    filename: 'app/src/main/java/ai/pran/service/ModelDownloadService.kt',
    language: 'kotlin',
    description: 'Foreground Service using OkHttp Range headers to reliably download 2GB-8GB GGUF models without process death.',
    code: `package ai.pran.service

import android.app.*
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File
import java.io.RandomAccessFile

class ModelDownloadService : Service() {

    private val client = OkHttpClient.Builder().build()

    companion object {
        const val CHANNEL_ID = "pran_ai_download_channel"
        const val NOTIF_ID = 1001
        const val EXTRA_URL = "extra_download_url"
        const val EXTRA_FILENAME = "extra_filename"

        fun startDownload(context: Context, url: String, filename: String) {
            val intent = Intent(context, ModelDownloadService::class.java).apply {
                putExtra(EXTRA_URL, url)
                putExtra(EXTRA_FILENAME, filename)
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(intent)
            } else {
                context.startService(intent)
            }
        }
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val url = intent?.getStringExtra(EXTRA_URL) ?: return START_NOT_STICKY
        val filename = intent.getStringExtra(EXTRA_FILENAME) ?: "model.gguf"

        val notification = createNotification("Starting download...", 0)
        startForeground(NOTIF_ID, notification)

        Thread {
            downloadResumableFile(url, filename)
        }.start()

        return START_STICKY
    }

    private fun downloadResumableFile(url: String, filename: String) {
        // Store in app-specific external directory (No READ/WRITE PERMISSION required)
        val targetDir = getExternalFilesDir("gguf_models") ?: filesDir
        val targetFile = File(targetDir, filename)
        val downloadedBytes = if (targetFile.exists()) targetFile.length() else 0L

        val request = Request.Builder()
            .url(url)
            .addHeader("Range", "bytes=$downloadedBytes-") // Resumable download
            .build()

        try {
            val response = client.newCall(request).execute()
            val responseBody = response.body ?: throw IllegalStateException("Empty response body")
            val totalSize = (responseBody.contentLength() + downloadedBytes)

            val inputStream = responseBody.byteStream()
            val randomAccessFile = RandomAccessFile(targetFile, "rw")
            randomAccessFile.seek(downloadedBytes)

            val buffer = ByteArray(8 * 1024)
            var bytesRead: Int
            var currentBytes = downloadedBytes
            var lastNotifTime = System.currentTimeMillis()

            while (inputStream.read(buffer).also { bytesRead = it } != -1) {
                randomAccessFile.write(buffer, 0, bytesRead)
                currentBytes += bytesRead

                val now = System.currentTimeMillis()
                if (now - lastNotifTime > 500) { // Throttle notification updates
                    val progress = ((currentBytes.toDouble() / totalSize) * 100).toInt()
                    val downloadedMb = currentBytes / (1024 * 1024)
                    val totalMb = totalSize / (1024 * 1024)
                    
                    updateNotification(
                        "Downloading $filename ($downloadedMb MB / $totalMb MB)",
                        progress
                    )
                    lastNotifTime = now
                }
            }

            randomAccessFile.close()
            inputStream.close()

            updateNotification("Download complete: $filename", 100)
            stopForeground(STOP_FOREGROUND_DETACH)
        } catch (e: Exception) {
            updateNotification("Download failed: \${e.localizedMessage}", 0)
            stopForeground(STOP_FOREGROUND_DETACH)
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Model Downloads",
                NotificationManager.IMPORTANCE_LOW
            )
            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(channel)
        }
    }

    private fun createNotification(contentText: String, progress: Int): Notification {
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("PranAI Model Downloader")
            .setContentText(contentText)
            .setSmallIcon(android.R.drawable.stat_sys_download)
            .setProgress(100, progress, false)
            .setOngoing(true)
            .build()
    }

    private fun updateNotification(contentText: String, progress: Int) {
        val manager = getSystemService(NotificationManager::class.java)
        manager.notify(NOTIF_ID, createNotification(contentText, progress))
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
`
  },

  compose_chat: {
    id: 'compose_chat',
    title: '6. Jetpack Compose Streaming Chat UI',
    filename: 'app/src/main/java/ai/pran/ui/ChatScreen.kt',
    language: 'kotlin',
    description: 'High-frequency streaming chat UI optimized with derivedStateOf, state hoisting, and key-indexed LazyColumn to eliminate UI jank.',
    code: `package ai.pran.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch

data class ChatMessage(
    val id: String,
    val sender: String,
    val text: String,
    val isStreaming: Boolean = false
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChatScreen(
    messages: List<ChatMessage>,
    isGenerating: Boolean,
    tokensPerSecond: Float,
    onSendMessage: (String) -> Unit,
    onStopGeneration: () -> Unit
) {
    var inputText by remember { mutableStateOf("") }
    val listState = rememberLazyListState()
    val coroutineScope = rememberCoroutineScope()

    // Auto-scroll to bottom as tokens stream in
    LaunchedEffect(messages.lastOrNull()?.text) {
        if (messages.isNotEmpty()) {
            listState.animateScrollToItem(messages.size - 1)
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("PranAI - On-Device LLM") },
                actions = {
                    if (isGenerating) {
                        Text(
                            text = "%.1f t/s".format(tokensPerSecond),
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.padding(end = 16.dp)
                        )
                    }
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            // LazyColumn using unique message keys to avoid redrawing old messages
            LazyColumn(
                state = listState,
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(
                    items = messages,
                    key = { message -> message.id }
                ) { message ->
                    MessageBubble(message = message)
                }
            }

            // Input Bar
            Surface(
                tonalElevation = 3.dp,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .padding(12.dp)
                        .fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedTextField(
                        value = inputText,
                        onValueChange = { inputText = it },
                        placeholder = { Text("Type prompt for local llama.cpp...") },
                        modifier = Modifier.weight(1f),
                        enabled = !isGenerating,
                        singleLine = false,
                        maxLines = 4
                    )

                    Spacer(modifier = Modifier.width(8.dp))

                    if (isGenerating) {
                        Button(
                            onClick = onStopGeneration,
                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error)
                        ) {
                            Text("Stop")
                        }
                    } else {
                        Button(
                            onClick = {
                                if (inputText.isNotBlank()) {
                                    onSendMessage(inputText)
                                    inputText = ""
                                }
                            },
                            enabled = inputText.isNotBlank()
                        ) {
                            Text("Send")
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun MessageBubble(message: ChatMessage) {
    val isUser = message.sender == "User"
    val alignment = if (isUser) Alignment.CenterEnd else Alignment.CenterStart
    val bubbleColor = if (isUser) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        contentAlignment = alignment
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 300.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(bubbleColor)
                .padding(12.dp)
        ) {
            Text(
                text = message.sender,
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = message.text + if (message.isStreaming) " ▌" else "",
                style = MaterialTheme.typography.bodyMedium,
                fontSize = 15.sp
            )
        }
    }
}
`
  },

  thermal_memory: {
    id: 'thermal_memory',
    title: '7. Memory & Thermal Throttling Manager',
    filename: 'app/src/main/java/ai/pran/system/ThermalAndMemoryManager.kt',
    language: 'kotlin',
    description: 'Monitors Android system RAM low-memory callbacks (onTrimMemory) and PowerManager thermal status listeners to dynamically drop threads and unload model state.',
    code: `package ai.pran.system

import android.content.ComponentCallbacks2
import android.content.Context
import android.content.res.Configuration
import android.os.Build
import android.os.PowerManager
import android.util.Log

class ThermalAndMemoryManager(
    private val context: Context,
    private val onReduceThreads: (newThreadCount: Int) -> Unit,
    private val onUnloadModelToSaveRam: () -> Unit
) : ComponentCallbacks2 {

    private val powerManager = context.getSystemService(Context.POWER_SERVICE) as PowerManager
    private var thermalListener: PowerManager.OnThermalStatusChangedListener? = null

    companion object {
        private const val TAG = "ThermalMemoryManager"
    }

    fun registerSystemListeners() {
        // Register ComponentCallbacks2 for low memory events
        context.registerComponentCallbacks(this)

        // Register Thermal Status Listener (Android 10+ / API 29+)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            thermalListener = PowerManager.OnThermalStatusChangedListener { status ->
                Log.w(TAG, "Thermal status changed: $status")
                when (status) {
                    PowerManager.THERMAL_STATUS_MODERATE -> {
                        // Drop thread count by 1 to mitigate CPU heating
                        onReduceThreads(3)
                    }
                    PowerManager.THERMAL_STATUS_SEVERE -> {
                        // Drop thread count to minimum 2 threads
                        onReduceThreads(2)
                    }
                    PowerManager.THERMAL_STATUS_CRITICAL,
                    PowerManager.THERMAL_STATUS_EMERGENCY -> {
                        // Unload model immediately to prevent SoC shutdown
                        Log.e(TAG, "CRITICAL THERMAL LEVEL REACHED! Emergency unloading model...")
                        onUnloadModelToSaveRam()
                    }
                    else -> {
                        onReduceThreads(4) // Reset to standard threads
                    }
                }
            }
            powerManager.addThermalStatusListener(context.mainExecutor, thermalListener!!)
        }
    }

    fun unregister() {
        context.unregisterComponentCallbacks(this)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && thermalListener != null) {
            powerManager.removeThermalStatusListener(thermalListener!!)
        }
    }

    // ComponentCallbacks2 callbacks
    override fun onTrimMemory(level: Int) {
        Log.w(TAG, "onTrimMemory received level: $level")
        when (level) {
            ComponentCallbacks2.TRIM_MEMORY_RUNNING_CRITICAL,
            ComponentCallbacks2.TRIM_MEMORY_COMPLETE -> {
                Log.e(TAG, "System critically low on RAM! Unloading model to avoid OS LMK kill.")
                onUnloadModelToSaveRam()
            }
            ComponentCallbacks2.TRIM_MEMORY_RUNNING_LOW -> {
                // Clear KV caches or reduce context length
                Log.w(TAG, "System low on RAM. Recommend reducing KV cache size.")
            }
        }
    }

    override fun onConfigurationChanged(newConfig: Configuration) {}
    override fun onLowMemory() {
        Log.e(TAG, "onLowMemory triggered! Unloading model.")
        onUnloadModelToSaveRam()
    }
}
`
  }
};

export const SAMPLE_GGUF_MODELS: GgufModelSpec[] = [
  {
    id: 'llama-3.2-3b-q4',
    name: 'Llama 3.2 3B Instruct',
    repo: 'meta-llama/Llama-3.2-3B-Instruct-GGUF',
    parameterCount: 3.2,
    quantType: 'Q4_K_M',
    sizeGb: 2.0,
    recommendedRamGb: 4,
    contextWindow: 4096,
    defaultTemp: 0.7
  },
  {
    id: 'qwen-2.5-7b-q4',
    name: 'Qwen 2.5 7B Instruct',
    repo: 'Qwen/Qwen2.5-7B-Instruct-GGUF',
    parameterCount: 7.0,
    quantType: 'Q4_K_M',
    sizeGb: 4.4,
    recommendedRamGb: 8,
    contextWindow: 4096,
    defaultTemp: 0.7
  },
  {
    id: 'phi-3.5-mini-q4',
    name: 'Phi 3.5 Mini Instruct',
    repo: 'microsoft/Phi-3.5-mini-instruct-GGUF',
    parameterCount: 3.8,
    quantType: 'Q4_K_M',
    sizeGb: 2.3,
    recommendedRamGb: 6,
    contextWindow: 4096,
    defaultTemp: 0.6
  },
  {
    id: 'gemma-2-2b-q4',
    name: 'Gemma 2 2B IT',
    repo: 'google/gemma-2-2b-it-GGUF',
    parameterCount: 2.6,
    quantType: 'Q4_K_M',
    sizeGb: 1.6,
    recommendedRamGb: 4,
    contextWindow: 2048,
    defaultTemp: 0.7
  }
];
