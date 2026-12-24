<script setup>
import vant from "../../js/lib-vant";
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import scanImg from "../../assets/scan.gif";
const router = useRouter();
const route = useRoute();

import Camera from "./element/camera.vue";
import { useTGSERV } from "../../stores/tgserv";
const tgserv = useTGSERV();

import { useOrder } from "../../stores/order";
const order = useOrder();

import { useScanner } from "../../stores/scanner";
const scanner = useScanner();


const scannedCode = ref("");
const errorMessage = ref("");
const isSubmitting = ref(false);
const handleScanError = (message) => {
  errorMessage.value = message || "相機啟動失敗";
};

const handleScanned = async (code) => {
  console.log("掃描結果:", code);
  scannedCode.value = code;
  await redeem(code)
  // await finishOrder(code);
};

const redeem = async (orderno) => {
  try {
    let posid = scanner.param("txtPOSID").value;
    var host = scanner.param("txtTGServHost").value;
    var apikey = scanner.param("txtTGServApiKey").value;
    if (import.meta.env.DEV) host = "";
    await tgserv.init(host, apikey)
    let res = await tgserv.redeem(posid, orderno);
    console.log("redeem:", res);
    router.push({ name: 'PAGE4' });


  } catch (error) {
    errorMessage.value = error?.message || "Redeem 失敗";
    console.error("Error redeem:", error);
    vant.msg(errorMessage.value, host + "," + apikey)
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
      <!-- <pre>{{ scanner }}</pre> -->
      <!-- <n-button @click="redeem('fe5c178b-239b-492c-9f77-c2253ba22f6f')">test</n-button> -->
      <n-card class="card-item" :bordered="false">
        <img :src="scanImg" alt="scan" />
      </n-card>

      <n-card class="card-item text-center" :bordered="false">
        <template #cover>
          <Camera @scanned="handleScanned" @error="handleScanError" />
        </template>
      </n-card>
    </div>

    <template #footer>
      <base-button-back @click="router.back()" />
      <!-- <base-button-back @click="goNextPage" /> -->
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