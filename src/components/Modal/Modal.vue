
<script setup>
// import { useMENU } from "@stores/menu";
// const menu = useMENU();
import { ref } from "vue";

const emit = defineEmits(["next"]);
const props = defineProps({
  title: {
    type: String,
    default: "Modal",
  },
  text: {
    type: String,
    default: "showModal",
  },
});
const visible = ref(false);
const show = () => {
  visible.value = true;
};
const close = () => {
  visible.value = false;
};
const next = () => {
  emit("next", "callback data");
  visible.value = false;
};
// 第二步：暴露方法
defineExpose({ show });
</script>
<style scoped>
</style>
<template>
  <n-button @click="show">{{ text }}</n-button>
  <n-modal
    v-model:show="visible"
    preset="card"
    :title="title"
    :trap-focus="true"
    :block-scroll="false"
    to="#layout-index"
    role="dialog"
    style="width: 700px; height: 90vh"
  >
    <slot />
    <template #footer>
      <n-button @click="next">next</n-button>
    </template>
  </n-modal>
  <!-- <n-modal
    v-model:show="visible"
    preset="card"
    title="Modal"
    :trap-focus="true"
    :block-scroll="false"
    to="#layout-index"
    role="dialog"
    style="width: 700px; max-height: 90vh"
  >
    <slot />
    <template #footer>
      <n-button @click="next">next</n-button>
    </template>
  </n-modal> -->
</template>