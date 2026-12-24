<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import jsQR from "jsqr";

const router = useRouter();
const videoElement = ref(null);
const result = ref("");
const errorMessage = ref("");
let stream = null;
let frameId = null;
let unmounted = false;
let lastScanTime = 0;
const emit = defineEmits(["scanned", "error"]);


const stopCamera = () => {
	if (frameId !== null) {
		cancelAnimationFrame(frameId);
		frameId = null;
	}
	if (stream) {
		stream.getTracks().forEach((track) => track.stop());
		stream = null;
	}
	if (videoElement.value) videoElement.value.srcObject = null;
};

const reportError = (error) => {
	console.error(error);
	if (!unmounted) errorMessage.value = `掃描失敗：${error.message || error}`;
	emit("error", error);
};

const startScan = async () => {
	try {
		if (!navigator.mediaDevices?.getUserMedia) {
			throw new Error("此裝置或環境不支援相機");
		}

		const cameraStream = await navigator.mediaDevices.getUserMedia({
			video: { facingMode: { ideal: "environment" } },
			audio: false,
		});
		if (unmounted) {
			cameraStream.getTracks().forEach((track) => track.stop());
			return;
		}

		stream = cameraStream;
		const video = videoElement.value;
		video.srcObject = stream;
		await video.play();
		if (unmounted) return;

		const canvas = document.createElement("canvas");
		const context = canvas.getContext("2d", { willReadFrequently: true });
		if (!context) throw new Error("無法讀取相機影像");

		const scanFrame = (time) => {
			try {
				if (time - lastScanTime >= 200 && video.videoWidth && video.videoHeight) {
					lastScanTime = time;
					canvas.width = video.videoWidth;
					canvas.height = video.videoHeight;
					context.drawImage(video, 0, 0, canvas.width, canvas.height);
					const image = context.getImageData(0, 0, canvas.width, canvas.height);
					if (!image.data) return;
					const code = jsQR(image.data, image.width, image.height);
					// if (code.data.trim() == "") return;
					if (code && code.data.trim() !== "") {
						result.value = code.data;

						stopCamera();
						emit("scanned", code.data);
						return;
						// setTimeout(() => {
						//   router.push({ name: 'PAGE1' })
						// }, 2000);
					}
				}
				frameId = requestAnimationFrame(scanFrame);
			} catch (error) {
				reportError(error);
				stopCamera();
			}
		};

		frameId = requestAnimationFrame(scanFrame);
	} catch (error) {
		reportError(error);
		stopCamera();
	}
};

onMounted(() => {
	void startScan();
});

onBeforeUnmount(() => {
	unmounted = true;
	stopCamera();
});
</script>

<template>
	<div class="w-[30rem] h-[30rem] bg-red-100">
		<video ref="videoElement" class="w-full h-full object-cover" autoplay muted playsinline></video>
	</div>
	<div v-if="errorMessage">{{ errorMessage }}</div>
	<div v-if="result">{{ result }}</div>
</template>
