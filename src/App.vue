<script setup>
import vant from "@js/lib-vant.js";
import { useScanner } from "@stores/scanner";
const scanner = useScanner();

import { useRoute, useRouter } from "vue-router";
const router = useRouter();
const route = useRoute();

// import FormInput from "./pages/Config/element/form-input.vue";

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { useIdle } from '@vueuse/core';
const { idle, lastActive, reset } = useIdle(60 * 1000) // 30 sec

const blockContextMenu = (event) => {
  event.preventDefault();
};

onMounted(() => {
  window.addEventListener('contextmenu', blockContextMenu);
});

onBeforeUnmount(() => {
  window.removeEventListener('contextmenu', blockContextMenu);
});


watch(idle, async (idleValue) => {
  if (idleValue) {
    if (route.name == "PAGE1") return; // already in welcome page
    // if (route.name == "Ucard") return; // in Ucard page
    // if (route.name == "Linepay") return; // in Linepay page
    // console.log('User is idle');
    // console.log('Full path:', route.fullPath);
    // console.log('Path:', route.path);
    // console.log('Query parameters:', route.query);
    // console.log('Route name:', route.name);
    // console.log('Route params:', route.params);

    let timer = setTimeout(async () => {
      // await router.push('/' + shopid + "/welcome?cid=" + kkclient.cid);
      router.push({ name: 'PAGE1' });
      router.go(0);
    }, 30 * 1000);
    console.log("in watch");
    await vant.confirm("是否要繼續?", "閒置過久", "繼續", "重新開始").then(() => {
      clearTimeout(timer);
      reset() // restarts the idle timer. Does not change lastActive value
    }).catch(() => {
      clearTimeout(timer);
      router.push({ name: 'PAGE1' });
    });
  }
})

let shopidRef = ref("");

const goToConfig = () => {
  // scanner.init();
  let shopid = shopidRef.value;
  if (shopid != "") {
    router.push({ name: 'CONFIG', params: { shopid } });
  }
};


const main = () => {
  scanner.init();
  // if (scanner.shopid === "") {
  //   router.push({ name: 'CONFIG', params: { shopid: "root" } });
  // } else {
  //   console.log("已設定店代號，直接前往 PAGE1");
  //   router.push({ name: 'PAGE1', params: { shopid: scanner.shopid } });
  // }
};
main();
</script>

<template>
  <RouterView />
</template>

<style scoped></style>
