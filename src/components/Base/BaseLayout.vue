<script setup>
const props = defineProps({
  refresh: {
    type: Boolean,
    default: false,
  },
});

import { useRouter } from "vue-router";

const router = useRouter();

const goToHome = () => {
  router.push({ name: 'PAGE1' });
};
</script>
<template>
  <n-layout position="absolute">
    <n-layout-header position="absolute" style="height: 100px; padding: 20px" bordered>
      <n-flex justify="space-between" align="center">
        <div class="mt-4"><slot name="header"></slot></div>
        <base-button v-if="props.refresh" text type="info" @click="goToHome">
          <n-icon>
            <Refresh />
          </n-icon>
          <span class="mx-1">重新開始</span>
        </base-button>
      </n-flex>
    </n-layout-header>
    <n-layout position="absolute" style="top: 100px; bottom: 100px">
      <n-layout content-style="padding: 24px;">
        <slot />
      </n-layout>
    </n-layout>
    <n-layout-footer bordered position="absolute" style="height: 100px; padding:10px 20px">
      <slot name="footer"></slot>
    </n-layout-footer>
  </n-layout>
</template>