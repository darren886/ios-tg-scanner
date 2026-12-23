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
  <n-h1>
    QRCode Scanner
  </n-h1>
</template>
