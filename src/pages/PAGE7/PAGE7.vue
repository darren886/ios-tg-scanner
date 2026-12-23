<script setup>
import vant from "@js/lib-vant.js"
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { ref } from "vue";
const result = ref(null);
import { useMENU } from "../../stores/menu";
const menu = useMENU();

const loadMenu = async () => {
  // Implement the logic to load the menu here
  try {
    vant.loading();
    await menu.init("042q7", "2222");
    result.value = menu.exttype;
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
      <n-h1>Page7</n-h1>
    </template>
    <n-flex>
      <n-button @click="loadMenu">
        載入雲端菜單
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
