<script setup>
import vant from "@js/lib-vant.js";
import { ref } from "vue";
const version = import.meta.env.VITE_SCANNER_VERSION;

import { useRoute, useRouter } from "vue-router";
const router = useRouter();
const route = useRoute();

import { useOrder } from "../../stores/order";
const order = useOrder();


import { useScanner } from "@stores/scanner";
import { VaccinesTwotone } from "@vicons/material";
const scanner = useScanner();

import ButtonConfig from "./element/button-config.vue";

const initAccessToken = async () => {
  try {
    vant.loading();
    await scanner.initAccessToken();
    return true;
  } catch (e) {
    return false;
  } finally {
    vant.clearLoading();
  }
};

const goNextPage = async () => {
  // if (!await initAccessToken()) return vant.msg("無效的令牌");

  // order.cell = "";
  // order.profile = null;
  // if (scanner.param("chkOCARD").value) {
  //   router.push({ name: 'PAGE2' });
  // } else {
  router.push({ name: 'PAGE5' });
  // }
};


const refresh = async () => {
  router.go(0);
};

const goToConfigPage = () => {
  router.push({ name: 'CONFIG' });
};
console.log("PAGE1 route.params", route.params);
</script>

<template>
  <BaseLayout>
    <template #header>
      <n-space>
        <n-icon size="40">
          <PrinterFilled />
        </n-icon>
        <n-h1>餐券自助列印</n-h1>
      </n-space>
    </template>
    <n-card :bordered="false" class="text-center">
      <base-button style="width:80%;height: 26rem;font-size: 4rem;" @click="goNextPage">
        開始
        <NIcon size="80" class="pl-6 animate__animated animate__infinite animate__pulse">
          <HandPointUpRegular />
        </NIcon>
      </base-button>
    </n-card>
    <!-- <pre>{{ scanner}}</pre> -->

    <template #footer>
      <div class="mt-4">
        <n-space justify="space-between" align="center">
          <n-h3 @click="refresh">{{ version }} ({{ scanner.param('txtPOSID').value }})</n-h3>
          <!-- <n-h3>Copyright © 2026 葆光全方位餐飲系統 Fitsoft</n-h3> -->
          <!-- <n-icon size="24" class="footer-config-icon" @click="goToConfigPage">
            <SettingsOutline />
          </n-icon> -->
          <ButtonConfig />
        </n-space>
      </div>
    </template>
  </BaseLayout>
</template>
