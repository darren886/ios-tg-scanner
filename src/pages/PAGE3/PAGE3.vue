<script setup>
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import scanImg from "../../assets/scan.gif";
const router = useRouter();
const route = useRoute();

import Camera from "./element/camera.vue";

import { useOrder } from "../../stores/order";
const order = useOrder();

import { useScanner } from "../../stores/scanner";
const scanner = useScanner();
order.tgv2ApiKey = scanner.tgv2ApiKey;

const currentPage = 5;

const goToPage = (page) => {
  router.push(`/page${page}`);
};

const goPrevPage = () => {
  router.back();
};

const goNextPage = () => {
  router.push({ name: 'PAGE4' });
};

const shopId = computed(() => {
  const value = route.params?.shopid;
  return Array.isArray(value) ? value[0] : value;
});

const scannedCode = ref("");
const result = ref(null);
const errorMessage = ref("");
const isSubmitting = ref(false);
const kioskRearOnly = ref(true);

const handleScanError = (message) => {
  errorMessage.value = message || "相機啟動失敗";
};

const handleScanned = async (code) => {
  console.log("掃描結果:", code);
  scannedCode.value = code;
  await finishOrder(code);
};

const finishOrder = async (orderNo = scannedCode.value) => {
  if (isSubmitting.value) {
    return;
  }

  if (!shopId.value) {
    errorMessage.value = "找不到店代號(shopid)";
    return;
  }

  try {
    isSubmitting.value = true;
    errorMessage.value = "";
    let res = await order.FinishOrder(shopId.value, orderNo, scanner.param("txtPOSID").value);
    result.value = res;
    console.log("finishOrder:", res);
    setTimeout(() => {
      if (res.code == "0000") goNextPage();
    }, 500);
  } catch (error) {
    errorMessage.value = error?.message || "FinishOrder 失敗";
    console.error("Error finishOrder:", error);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <BaseLayout refresh>
    <template #header>
      <n-h1>出示手機線上點餐QRCode進行掃描</n-h1>
    </template>
    <div class="cards-row">
      <n-card class="card-item" :bordered="false">
        <img :src="scanImg" alt="scan" />
      </n-card>

      <n-card class="card-item text-center" :bordered="false">
        <template #cover>
          <Camera :rear-only="kioskRearOnly" @scanned="handleScanned" @error="handleScanError" />
        </template>
      </n-card>
    </div>

    <template #footer>
      <base-button-back @click="goPrevPage" />
    </template>
  </BaseLayout>
</template>

<style scoped>
.cards-row {
  width: 100vw;
  max-width: 100vw;
  margin-left: calc(50% - 50vw);
  margin-right: calc(50% - 50vw);
  padding: 0 16px;
  box-sizing: border-box;
  display: flex;
  gap: 16px;
}

.card-item {
  flex: 1 1 0;
  min-width: 0;
}

.card-item :deep(img) {
  width: 100%;
  display: block;
}

@media (max-width: 1024px) {
  .cards-row {
    width: 100%;
    max-width: 100%;
    margin: 0;
    padding: 0;
    flex-direction: column;
  }
}
</style>