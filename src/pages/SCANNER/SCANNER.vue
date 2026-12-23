<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import jsQR from "jsqr";
import apiOrder from "../../js/api-order";

const videoRef = ref(null);
const canvasRef = ref(null);
const isScanning = ref(false);
const isCameraReady = ref(false);
const isSupported = ref(true);
const errorMessage = ref("");
const scannedText = ref("");
const cameraFacing = ref("environment");
const fullscreenMessage = ref("");
const isAudioReady = ref(false);
const hasUserActivated = ref(false);
const isSubmittingOrder = ref(false);
const finishOrderResult = ref(null);
const route = useRoute();
const isIOS = computed(() => {
  const ua = navigator.userAgent || "";
  const platform = navigator.platform || "";
  const touchPoints = navigator.maxTouchPoints || 0;
  return /iPad|iPhone|iPod/i.test(ua) || (platform === "MacIntel" && touchPoints > 1);
});

const routeParamsText = computed(() => JSON.stringify(route.params ?? {}, null, 2));
const shopId = computed(() => {
  const value = route.params?.shopid;
  return Array.isArray(value) ? value[0] : value;
});
const isShopIdMissing = computed(() => !shopId.value);
const missingShopIdMessage = "請指定掃碼點餐店代號";
const finishOrderResultText = computed(() => {
  if (finishOrderResult.value == null) {
    return "";
  }

  if (typeof finishOrderResult.value === "string") {
    return finishOrderResult.value;
  }

  return JSON.stringify(finishOrderResult.value, null, 2);
});

const handleScanResult = async (orderNo) => {
  scannedText.value = orderNo;
  playScanSuccessSound();
  scheduleClearResult();

  if (isShopIdMissing.value) {
    errorMessage.value = missingShopIdMessage;
    return;
  }

  try {
    isSubmittingOrder.value = true;
    const response = await apiOrder.FinishOrder(shopId.value, orderNo);
    finishOrderResult.value = response;
    errorMessage.value = "";
  } catch (error) {
    finishOrderResult.value = {
      success: false,
      message: error?.message || "FinishOrder 呼叫失敗",
    };
    errorMessage.value = error?.message || "FinishOrder 呼叫失敗";
  } finally {
    isSubmittingOrder.value = false;
  }
};

let stream = null;
let animationFrameId = 0;
let detector = null;
let audioContext = null;
let lastSoundAt = 0;
let clearResultTimer = 0;
let removeAudioUnlockListeners = null;

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

const isAbortLikeError = (error) => {
  const message = (error?.message || "").toLowerCase();
  return error?.name === "AbortError" || message.includes("aborted");
};

const getVideoConstraintsCandidates = () => [
  { facingMode: { exact: cameraFacing.value } },
  { facingMode: { ideal: cameraFacing.value } },
  { facingMode: cameraFacing.value },
  true,
];

const openCameraStream = async () => {
  const candidates = getVideoConstraintsCandidates();
  let lastError = null;

  for (const video of candidates) {
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: false,
        video,
      });
    } catch (error) {
      lastError = error;

      if (isIOS.value && isAbortLikeError(error)) {
        await wait(180);
      }
    }
  }

  throw lastError || new Error("無法啟動相機");
};

const bindStreamToVideo = async (videoElement, mediaStream) => {
  videoElement.srcObject = mediaStream;

  try {
    await videoElement.play();
  } catch (error) {
    if (!isIOS.value || !isAbortLikeError(error)) {
      throw error;
    }

    await wait(160);
    await videoElement.play();
  }
};

const getAudioContext = () => {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    return null;
  }

  if (!audioContext || audioContext.state === "closed") {
    audioContext = new AudioContextClass();
  }

  return audioContext;
};

const unregisterAudioUnlockListeners = () => {
  if (removeAudioUnlockListeners) {
    removeAudioUnlockListeners();
    removeAudioUnlockListeners = null;
  }
};

const unlockAudio = async () => {
  try {
    const context = getAudioContext();

    if (!context) {
      isAudioReady.value = false;
      return;
    }

    if (context.state === "suspended" || context.state === "interrupted") {
      await context.resume();
    }

    // Prime the audio pipeline after user gesture (required by iOS Safari).
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + 0.01);

    const unlocked = context.state === "running";
    isAudioReady.value = unlocked;

    if (unlocked) {
      unregisterAudioUnlockListeners();
    }
  } catch (error) {
    isAudioReady.value = false;
    // Keep listeners active; we'll retry on the next user interaction.
  }
};

const registerAudioUnlockListeners = () => {
  if (removeAudioUnlockListeners) {
    return;
  }

  const events = ["touchstart", "pointerdown", "click", "keydown"];
  const handler = () => {
    unlockAudio();
  };

  events.forEach((eventName) => {
    window.addEventListener(eventName, handler, { passive: true });
  });

  removeAudioUnlockListeners = () => {
    events.forEach((eventName) => {
      window.removeEventListener(eventName, handler);
    });
  };
};

const scheduleClearResult = () => {
  if (clearResultTimer) {
    clearTimeout(clearResultTimer);
  }

  clearResultTimer = window.setTimeout(() => {
    scannedText.value = "";
    clearResultTimer = 0;
  }, 2000);
};

const playScanSuccessSound = async () => {
  const now = Date.now();

  // Prevent rapid repeat sounds when the same code is captured across nearby frames.
  if (now - lastSoundAt < 900) {
    return;
  }

  lastSoundAt = now;

  try {
    const context = getAudioContext();

    if (!context) {
      return;
    }

    if (context.state === "suspended" || context.state === "interrupted") {
      await context.resume();
    }

    if (context.state !== "running") {
      isAudioReady.value = false;
      registerAudioUnlockListeners();
      return;
    }

    isAudioReady.value = true;

    const duration = 0.18;
    const t0 = context.currentTime;
    const osc = context.createOscillator();
    const gain = context.createGain();

    osc.type = "square";
    osc.frequency.setValueAtTime(1860, t0);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(1.2, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.145);

    osc.connect(gain);
    gain.connect(context.destination);
    osc.start(t0);
    osc.stop(t0 + duration);
  } catch (error) {
    console.warn("音效播放失敗", error);
  }
};

const cameraLabel = computed(() =>
  cameraFacing.value === "environment" ? "後置鏡頭" : "前置鏡頭"
);

const isStandaloneMode = computed(() => {
  const mediaMode = window.matchMedia?.("(display-mode: standalone)")?.matches;
  const iosMode = window.navigator?.standalone === true;
  return Boolean(mediaMode || iosMode);
});

const handleAppForeground = () => {
  isAudioReady.value = false;
  registerAudioUnlockListeners();
  unlockAudio();
};

const enterFullscreen = async () => {
  fullscreenMessage.value = "";

  const element = document.documentElement;
  const requestFullscreen =
    element.requestFullscreen ||
    element.webkitRequestFullscreen ||
    element.msRequestFullscreen;

  if (!requestFullscreen) {
    fullscreenMessage.value = "此裝置不支援瀏覽器全螢幕，建議加入主畫面後開啟。";
    return;
  }

  try {
    await requestFullscreen.call(element);
  } catch (error) {
    fullscreenMessage.value = "全螢幕啟動失敗，請改用主畫面圖示開啟。";
  }
};

const stopScanner = () => {
  isScanning.value = false;

  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = 0;
  }

  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }

  if (videoRef.value) {
    videoRef.value.srcObject = null;
  }
};

const scanFrame = async () => {
  if (!isScanning.value || !videoRef.value || !detector) {
    return;
  }

  try {
    const barcodes = await detector.detect(videoRef.value);

    if (barcodes.length > 0) {
      const nextValue = barcodes[0].rawValue;

      if (nextValue && nextValue !== scannedText.value) {
        handleScanResult(nextValue);
      }
    }
  } catch (error) {
    errorMessage.value = error?.message || "掃描失敗";
  }

  animationFrameId = requestAnimationFrame(scanFrame);
};

const scanWithCanvas = () => {
  if (!isScanning.value || !videoRef.value || !canvasRef.value) {
    return;
  }

  const video = videoRef.value;
  const canvas = canvasRef.value;

  if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
    animationFrameId = requestAnimationFrame(scanWithCanvas);
    return;
  }

  const width = video.videoWidth;
  const height = video.videoHeight;
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", { willReadFrequently: true });

  if (!context) {
    errorMessage.value = "無法取得畫布內容";
    return;
  }

  context.drawImage(video, 0, 0, width, height);

  const imageData = context.getImageData(0, 0, width, height);
  const code = jsQR(imageData.data, width, height, {
    inversionAttempts: "dontInvert",
  });

  if (code?.data && scannedText.value !== code.data) {
    handleScanResult(code.data);
  }

  animationFrameId = requestAnimationFrame(scanWithCanvas);
};

const startScanner = async () => {
  await unlockAudio();

  stopScanner();

  if (isIOS.value) {
    await wait(120);
  }

  if (clearResultTimer) {
    clearTimeout(clearResultTimer);
    clearResultTimer = 0;
  }

  errorMessage.value = "";
  scannedText.value = "";
  isCameraReady.value = false;

  if (!navigator.mediaDevices?.getUserMedia) {
    isSupported.value = false;
    errorMessage.value = "此瀏覽器不支援相機存取";
    return;
  }

  try {
    stream = await openCameraStream();

    if (!videoRef.value) {
      return;
    }

    await bindStreamToVideo(videoRef.value, stream);

    isCameraReady.value = true;
    isScanning.value = true;
    animationFrameId = requestAnimationFrame(scanWithCanvas);
  } catch (error) {
    errorMessage.value = error?.message || "無法啟動相機";
  }
};

const switchCamera = async () => {
  cameraFacing.value = cameraFacing.value === "environment" ? "user" : "environment";
  await startScanner();
};

const activateIOSExperience = async () => {
  hasUserActivated.value = true;
  await unlockAudio();
  await startScanner();
};

onMounted(() => {
  registerAudioUnlockListeners();
  window.addEventListener("pageshow", handleAppForeground);
  document.addEventListener("visibilitychange", handleAppForeground);

  if (!isIOS.value) {
    hasUserActivated.value = true;
    startScanner();
  }
});

onBeforeUnmount(() => {
  stopScanner();
  unregisterAudioUnlockListeners();
  window.removeEventListener("pageshow", handleAppForeground);
  document.removeEventListener("visibilitychange", handleAppForeground);

  if (clearResultTimer) {
    clearTimeout(clearResultTimer);
    clearResultTimer = 0;
  }

  if (audioContext) {
    audioContext.close();
    audioContext = null;
  }
});
</script>

<template>
  <div class="min-h-screen bg-[radial-gradient(circle_at_top,rgba(70,130,180,0.18),transparent_42%),linear-gradient(180deg,#0f172a_0%,#111827_55%,#020617_100%)] p-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-[19px] text-slate-200 max-sm:p-3 max-sm:pb-[calc(5.5rem+env(safe-area-inset-bottom))] landscape:pr-[max(2rem,env(safe-area-inset-right))]">
    <div class="mx-auto mb-2 max-w-[720px]">
      <n-h1 class="text-5xl text-sky-300 max-sm:text-4xl">SCANNER</n-h1>
    </div>

    <section class="mx-auto max-w-[720px] rounded-3xl border border-slate-400/20 bg-slate-900/70 p-3 shadow-[0_24px_80px_rgba(2,6,23,0.42)] backdrop-blur-[18px] max-sm:rounded-[20px] max-sm:p-2.5 landscape:max-w-[980px]">
      <div class="flex flex-col gap-3 landscape:flex-row landscape:items-start">
        <div class="landscape:w-[62%] landscape:flex-none">
          <div class="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-slate-950">
            <video
              ref="videoRef"
              autoplay
              muted
              playsinline
              webkit-playsinline="true"
              class="block h-full w-full object-cover"
            ></video>

            <canvas ref="canvasRef" class="hidden"></canvas>

            <div class="pointer-events-none absolute inset-0 grid place-items-center bg-gradient-to-b from-slate-950/10 to-slate-950/30">
              <div class="relative aspect-square w-[min(60vw,280px)] rounded-[20px] border-2 border-sky-300/95 shadow-[0_0_0_999px_rgba(2,6,23,0.34)] landscape:w-[min(32vw,260px)]">
                <div class="absolute inset-[14px] rounded-[14px] border border-white/20"></div>
              </div>
            </div>

            <div
              class="absolute left-3 top-3 rounded-full border border-slate-400/20 bg-slate-900/80 px-3 py-2 text-[17px] text-slate-50"
              :class="isCameraReady ? 'text-emerald-300' : ''"
            >
              {{ isCameraReady ? "相機已啟動" : "啟動相機中" }}
            </div>
          </div>
        </div>

        <div class="landscape:w-[38%] landscape:flex-none">
          <div class="flex flex-wrap gap-3">
            <button
              v-if="isIOS && !hasUserActivated"
              type="button"
              class="cursor-pointer rounded-full border border-emerald-300/40 bg-emerald-300/10 px-5 py-3.5 text-lg font-bold text-emerald-100"
              @click="activateIOSExperience"
            >
              啟用聲音並開始掃描
            </button>
            <button
              v-else-if="isIOS && !isAudioReady"
              type="button"
              class="cursor-pointer rounded-full border border-emerald-300/40 bg-emerald-300/10 px-5 py-3.5 text-lg font-bold text-emerald-100"
              @click="unlockAudio"
            >
              重新啟用聲音
            </button>
            <button
              v-if="!isIOS"
              type="button"
              class="cursor-pointer rounded-full border border-slate-400/20 bg-slate-800/90 px-5 py-3.5 text-lg font-bold text-slate-200"
              @click="enterFullscreen"
            >
              進入全螢幕
            </button>
            <button
              type="button"
              class="cursor-pointer rounded-full bg-gradient-to-br from-sky-300 to-sky-100 px-5 py-3.5 text-lg font-bold text-slate-900"
              @click="switchCamera"
            >
              切換到{{ cameraFacing === 'environment' ? '前' : '後' }}鏡頭
            </button>
            <button
              type="button"
              class="cursor-pointer rounded-full border border-slate-400/20 bg-slate-800/90 px-5 py-3.5 text-lg font-bold text-slate-200"
              @click="startScanner"
            >
              重新啟動
            </button>
          </div>

          <p v-if="errorMessage" class="mt-3.5 text-lg leading-[1.6] text-rose-300">{{ errorMessage }}</p>
          <p v-if="isSubmittingOrder" class="mt-2 text-lg leading-[1.6] text-sky-200">正在送出 FinishOrder...</p>
          <p v-else-if="!isSupported" class="mt-3.5 text-lg leading-[1.6] text-rose-300">此瀏覽器不支援相機存取</p>
          <p v-if="fullscreenMessage" class="mt-2 text-lg leading-[1.6] text-amber-300">{{ fullscreenMessage }}</p>
          <p v-if="isIOS && !hasUserActivated" class="mt-2 text-lg leading-[1.6] text-amber-200">iPad 主畫面模式需先點一次「啟用聲音並開始掃描」。</p>
          <p v-else-if="isIOS && !isAudioReady" class="mt-2 text-lg leading-[1.6] text-amber-200">聲音暫時中斷，請點「重新啟用聲音」。</p>

          <div
            v-if="isIOS && !isStandaloneMode"
            class="mt-3 rounded-[14px] border border-amber-300/30 bg-amber-300/10 p-3 text-lg leading-[1.6] text-amber-100"
          >
            iPad 建議先用 Safari「加入主畫面」，再從主畫面圖示啟動，可獲得更接近 kiosk 的全螢幕體驗。
          </div>

          <div
            v-if="isIOS && isStandaloneMode"
            class="mt-3 rounded-[14px] border border-emerald-300/30 bg-emerald-300/10 p-3 text-lg leading-[1.6] text-emerald-100"
          >
            已在主畫面模式開啟。若要鎖定現場展示，請搭配 iPad 引導使用模式。
          </div>

          <div class="mt-3 rounded-[18px] border border-slate-400/20 bg-slate-900/80 p-3.5">
            <p class="mb-2 text-lg uppercase tracking-[0.08em] text-sky-300">shopid</p>
            <p class="m-0 break-all text-4xl leading-[1.35] text-slate-100">{{ shopId || missingShopIdMessage }}</p>
            <p v-if="isShopIdMissing" class="mt-2 text-lg leading-[1.6] text-amber-300">{{ missingShopIdMessage }}</p>
            <details class="mt-3">
              <summary class="cursor-pointer text-lg text-slate-300">查看 route.params</summary>
              <pre class="mt-2 m-0 whitespace-pre-wrap break-all text-lg leading-[1.6] text-slate-100">{{ routeParamsText }}</pre>
            </details>
          </div>

          <div class="mt-3 mr-2 rounded-[18px] border border-slate-400/20 bg-slate-900/80 p-3.5 landscape:mr-4">
            <p class="mb-2 text-lg uppercase tracking-[0.08em] text-sky-300">掃描結果</p>
            <p v-if="scannedText" class="m-0 break-all text-5xl leading-[1.45] max-sm:text-4xl">{{ scannedText }}</p>
            <p v-else class="m-0 text-2xl text-slate-200/70 max-sm:text-xl">將 QR Code 對準中間框線即可自動辨識</p>
          </div>

          <div class="mt-3 mr-2 rounded-[18px] border border-slate-400/20 bg-slate-900/80 p-3.5 landscape:mr-4">
            <p class="mb-2 text-lg uppercase tracking-[0.08em] text-sky-300">FinishOrder 結果</p>
            <pre
              v-if="finishOrderResultText"
              class="m-0 whitespace-pre-wrap break-all text-lg leading-[1.6] text-slate-100"
            >{{ finishOrderResultText }}</pre>
            <p v-else class="m-0 text-2xl text-slate-200/70 max-sm:text-xl">尚未呼叫 FinishOrder</p>
          </div>
        </div>
      </div>
    </section>

    <p class="fixed inset-x-0 bottom-0 z-40 m-0 border-t border-slate-400/20 bg-slate-950/85 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-center text-lg text-slate-300/90 backdrop-blur-md max-sm:text-base">
      Copyright © 2026 葆光全方位餐飲系統 Fitsoft
    </p>
  </div>
</template>
