<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import jsQR from "jsqr";

const props = defineProps({
	rearOnly: {
		type: Boolean,
		default: false,
	},
});

const emit = defineEmits(["scanned", "error"]);

const videoRef = ref(null);
const canvasRef = ref(null);
const isStarting = ref(false);
const isRunning = ref(false);
const errorMessage = ref("");
const cameraFacing = ref("environment");

let stream = null;
let animationFrameId = 0;
let lastCode = "";
let lastScanAt = 0;
let keepRunningOnForeground = false;

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

const isIOSLikeDevice = () => {
	const ua = navigator.userAgent || "";
	const platform = navigator.platform || "";
	const touchPoints = navigator.maxTouchPoints || 0;
	return /iPad|iPhone|iPod/i.test(ua) || (platform === "MacIntel" && touchPoints > 1);
};

const isAbortLikeError = (error) => {
	const message = (error?.message || "").toLowerCase();
	return error?.name === "AbortError" || message.includes("aborted");
};

const getCameraDevices = async () => {
	if (!navigator.mediaDevices?.enumerateDevices) {
		return [];
	}

	const devices = await navigator.mediaDevices.enumerateDevices();
	return devices.filter((item) => item.kind === "videoinput");
};

const stopCamera = () => {
	isRunning.value = false;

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

const scanLoop = () => {
	if (!isRunning.value || !videoRef.value || !canvasRef.value) {
		return;
	}

	const video = videoRef.value;
	const canvas = canvasRef.value;

	if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
		animationFrameId = requestAnimationFrame(scanLoop);
		return;
	}

	canvas.width = video.videoWidth;
	canvas.height = video.videoHeight;

	const ctx = canvas.getContext("2d", { willReadFrequently: true });

	if (!ctx) {
		errorMessage.value = "Cannot read camera frame";
		emit("error", errorMessage.value);
		return;
	}

	ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

	const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
	const code = jsQR(frame.data, canvas.width, canvas.height, {
		inversionAttempts: "dontInvert",
	});

	if (code?.data) {
		const now = Date.now();
		const isDuplicate = code.data === lastCode && now - lastScanAt < 1200;

		if (!isDuplicate) {
			lastCode = code.data;
			lastScanAt = now;
			emit("scanned", code.data);
		}
	}

	animationFrameId = requestAnimationFrame(scanLoop);
};

const getPreferredDeviceId = async () => {
	const cameras = await getCameraDevices();

	if (!cameras.length) {
		return "";
	}

	const backHint = /back|rear|environment|後|背面/i;
	const frontHint = /front|user|前|自拍/i;
	const matcher = props.rearOnly || cameraFacing.value === "environment" ? backHint : frontHint;
	const matched = cameras.find((cam) => matcher.test(cam.label || ""));

	return matched?.deviceId || "";
};

const getAlternateDeviceId = async (currentDeviceId, targetFacing) => {
	const cameras = await getCameraDevices();

	if (!cameras.length) {
		return "";
	}

	const backHint = /back|rear|environment|後|背面/i;
	const frontHint = /front|user|前|自拍/i;
	const preferredMatcher = targetFacing === "environment" ? backHint : frontHint;
	const sameDevice = (cam) => !!currentDeviceId && cam.deviceId === currentDeviceId;

	const preferred = cameras.find((cam) => preferredMatcher.test(cam.label || "") && !sameDevice(cam));
	if (preferred?.deviceId) {
		return preferred.deviceId;
	}

	const fallback = cameras.find((cam) => !sameDevice(cam));
	return fallback?.deviceId || "";
};

const getVideoConstraintsCandidates = async (currentDeviceId = "", forceDeviceId = "") => {
	const facingMode = props.rearOnly ? "environment" : cameraFacing.value;

	if (forceDeviceId) {
		return [{ deviceId: { exact: forceDeviceId } }];
	}

	const candidates = [{ facingMode: { exact: facingMode } }, { facingMode: { ideal: facingMode } }, { facingMode }];

	const alternateDeviceId = await getAlternateDeviceId(currentDeviceId, facingMode);
	if (alternateDeviceId) {
		candidates.unshift({ deviceId: { exact: alternateDeviceId } });
	}

	const preferredDeviceId = await getPreferredDeviceId();
	if (preferredDeviceId) {
		candidates.unshift({ deviceId: { exact: preferredDeviceId } });
	}

	// Last fallback for devices with stricter camera constraints.
	candidates.push(true);

	return candidates;
};

const getCurrentVideoDeviceId = () => {
	if (!stream) {
		return "";
	}

	const [track] = stream.getVideoTracks();
	const settings = track?.getSettings?.();
	return settings?.deviceId || "";
};

const openCameraStream = async (currentDeviceId = "", forceDeviceId = "") => {
	const candidates = await getVideoConstraintsCandidates(currentDeviceId, forceDeviceId);

	let lastError = null;
	const isIOS = isIOSLikeDevice();

	for (const video of candidates) {
		try {
			return await navigator.mediaDevices.getUserMedia({
				audio: false,
				video,
			});
		} catch (error) {
			lastError = error;

			if (isIOS && isAbortLikeError(error)) {
				await wait(180);
			}
		}
	}

	if (isIOS && isAbortLikeError(lastError)) {
		await wait(220);
		return await navigator.mediaDevices.getUserMedia({
			audio: false,
			video: true,
		});
	}

	throw lastError || new Error("無法啟動相機");
};

const bindStreamToVideo = async (videoElement, mediaStream) => {
	videoElement.srcObject = mediaStream;

	try {
		await videoElement.play();
	} catch (error) {
		if (!isIOSLikeDevice() || !isAbortLikeError(error)) {
			throw error;
		}

		await wait(160);
		await videoElement.play();
	}
};

const startCamera = async (currentDeviceId = "", forceDeviceId = "") => {
	if (!navigator.mediaDevices?.getUserMedia) {
		errorMessage.value = "此瀏覽器不支援相機 API";
		emit("error", errorMessage.value);
		return;
	}

	isStarting.value = true;
	errorMessage.value = "";
	const isIOS = isIOSLikeDevice();

	if (props.rearOnly) {
		cameraFacing.value = "environment";
	}

	stopCamera();

	if (isIOS) {
		await wait(120);
	}

	try {
		stream = await openCameraStream(currentDeviceId, forceDeviceId);

		if (!videoRef.value) {
			return;
		}

		await bindStreamToVideo(videoRef.value, stream);

		isRunning.value = true;
		keepRunningOnForeground = true;
		animationFrameId = requestAnimationFrame(scanLoop);
	} catch (error) {
		errorMessage.value = error?.message || "無法存取相機";
		emit("error", errorMessage.value);
	} finally {
		isStarting.value = false;
	}
};

const toggleCameraFacing = async () => {
	if (props.rearOnly || isStarting.value) {
		return;
	}

	const cameras = await getCameraDevices();
	const currentDeviceId = getCurrentVideoDeviceId();

	if (cameras.length > 1) {
		const currentIndex = cameras.findIndex((cam) => cam.deviceId === currentDeviceId);
		const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % cameras.length : 0;
		const nextCamera = cameras[nextIndex];
		const frontHint = /front|user|前|自拍/i;
		cameraFacing.value = frontHint.test(nextCamera?.label || "") ? "user" : "environment";
		await startCamera(currentDeviceId, nextCamera?.deviceId || "");

		const switchedDeviceId = getCurrentVideoDeviceId();
		if (currentDeviceId && switchedDeviceId && switchedDeviceId === currentDeviceId) {
			errorMessage.value = "瀏覽器未切換到另一顆鏡頭，請改用系統瀏覽器開啟或檢查 WebView 限制";
			emit("error", errorMessage.value);
		}
		return;
	}

	errorMessage.value = "目前只偵測到一顆鏡頭，無法切換前後鏡頭";
	emit("error", errorMessage.value);
	return;
};

const handleForegroundResume = () => {
	if (!document.hidden && keepRunningOnForeground && !isRunning.value && !isStarting.value) {
		startCamera();
	}
};

onMounted(() => {
	window.addEventListener("pageshow", handleForegroundResume);
	document.addEventListener("visibilitychange", handleForegroundResume);
	startCamera();
});

watch(
	() => props.rearOnly,
	async (nextValue, prevValue) => {
		if (nextValue && cameraFacing.value !== "environment") {
			cameraFacing.value = "environment";
		}

		if (nextValue !== prevValue && (isRunning.value || keepRunningOnForeground)) {
			await startCamera();
		}
	}
);

onBeforeUnmount(() => {
	keepRunningOnForeground = false;
	window.removeEventListener("pageshow", handleForegroundResume);
	document.removeEventListener("visibilitychange", handleForegroundResume);
	stopCamera();
});
</script>

<template>
	<section class="camera-card">
		<div class="video-wrapper">
			<video ref="videoRef" autoplay muted playsinline webkit-playsinline="true" class="video"></video>
			<canvas ref="canvasRef" class="hidden"></canvas>

			<div class="scan-mask">
				<div class="scan-box"></div>
			</div>
		</div>
		<div class="camera-actions">
			<base-button text @click="startCamera">重新啟動相機</base-button>
			<!-- <base-button text @click="toggleCameraFacing">
				切換到{{ cameraFacing === "environment" ? "前鏡頭" : "後鏡頭" }}
			</base-button> -->
		</div>

		<p v-if="errorMessage" class="error-text">{{ errorMessage }}</p>
	</section>
</template>

<style scoped>
.camera-card {
	width: 100%;
}

.video-wrapper {
	position: relative;
	overflow: hidden;
	border-radius: 16px;
	background: #111827;
	aspect-ratio: 4 / 3;
}

.video {
	display: block;
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.scan-mask {
	pointer-events: none;
	position: absolute;
	inset: 0;
	display: grid;
	place-items: center;
}

.scan-box {
	width: min(58vw, 220px);
	aspect-ratio: 1 / 1;
	border: 2px solid rgba(255, 255, 255, 0.95);
	border-radius: 12px;
	box-shadow: 0 0 0 999px rgba(0, 0, 0, 0.35);
}

.error-text {
	margin-top: 10px;
	color: #dc2626;
	word-break: break-word;
}

.camera-actions {
	margin-top: 10px;
	display: flex;
	gap: 8px;
	flex-wrap: wrap;
}

.hidden {
	display: none;
}
</style>
