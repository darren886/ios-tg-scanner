<script setup>
import vant from "@js/lib-vant.js"
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { ref } from "vue";
import { useMPOV2 } from "../../stores/mpov2";
const mpov2 = useMPOV2();
const result = ref(null);

const loadMenu = async () => {
  // Implement the logic to load the menu here
  try {
    vant.loading();
    result.value = null;
    await mpov2.init(host.value, "fits0800666811fits");
    result.value = mpov2.menuitem;
  } catch (e) {
    vant.msg("載入菜單失敗");
  } finally {
    vant.clearLoading();
  }
};


import { useRoute, useRouter } from "vue-router";
const router = useRouter();
const route = useRoute();


const host = ref("")
host.value = import.meta.env.VITE_MPOV2_HOST
</script>

<template>
  <BaseLayout>
    <template #header>
      <n-h1>Page6</n-h1>
    </template>
    <n-flex>
      <n-button @click="loadMenu">
        載入地端菜單
      </n-button>

      <n-button @click=" router.push({ name: 'PAGE1' })">
        page1
      </n-button>



    </n-flex>
    <pre>{{ result }}</pre>

    <template #footer>
      <n-h3>host:{{ host }}</n-h3>
    </template>
  </BaseLayout>
</template>
