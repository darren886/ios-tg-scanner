<script setup>

import { useScanner } from "@stores/scanner";
const scanner = useScanner();

import { useRouter } from "vue-router";
const router = useRouter();


import { computed, ref, watch } from 'vue';
// import { RouterView, useRoute } from 'vue-router';

// const route = useRoute();
// const missingShopIdMessage = '請指定店代號';
// const missingShopIdHint = '請在網址路徑帶入 店代號 例如 /demo-shop';

// const parsePageNumber = (path) => {
//   const matched = path.match(/^\/page(\d+)$/i);
//   return matched ? Number(matched[1]) : null;
// };

// const previousPageNumber = ref(parsePageNumber(route.path));
// const transitionName = ref('route-drawer-right');

// watch(
//   () => route.path,
//   (newPath) => {
//     const nextPageNumber = parsePageNumber(newPath);

//     if (nextPageNumber != null && previousPageNumber.value != null) {
//       transitionName.value = nextPageNumber < previousPageNumber.value
//         ? 'route-drawer-left'
//         : 'route-drawer-right';
//     } else {
//       transitionName.value = 'route-drawer-right';
//     }

//     previousPageNumber.value = nextPageNumber;
//   }
// );

// const shopId = computed(() => {
//   const value = route.params?.shopid;
//   return Array.isArray(value) ? value[0] : value;
// });

// const showMissingShopIdPrompt = computed(() => !shopId.value && route.name !== 'E404');

let shopidRef = ref("");

const goToConfig = () => {
  // scanner.init();
  let shopid = shopidRef.value;
  if (shopid != "") {
    // scanner.init(shopid);
    router.push({ name: 'CONFIG', params: { shopid: "fitsoft" } });
  }
};

const main = () => {
  scanner.init();
  if (scanner.shopid === "") {
    router.push({ name: 'CONFIG', params: { shopid: "root" } });
  } else {
    console.log("已設定店代號，直接前往 PAGE1");
    router.push({ name: 'PAGE1', params: { shopid: scanner.shopid } });
  }
};
// main();
</script>

<template>
  <BaseLayout>
    <template #header>
      <n-h1>初始化設定</n-h1>
    </template>


  </BaseLayout>


</template>
