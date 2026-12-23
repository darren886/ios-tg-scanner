
<script setup>
// import { useMENU } from "@stores/menu";
// const menu = useMENU();
import { ref } from "vue";

const emit = defineEmits(["next"]);
// const props = defineProps({
//   title: {
//     type: String,
//     default: "",
//   },
// });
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
</script>

<template>
  <n-button @click="show">Drawer</n-button>
  <n-drawer
    v-model:show="visible"
    width="50%"
    height="100%"
    placement="right"
    :trap-focus="true"
    :block-scroll="false"
    to="#layout-index"
  >
    <n-drawer-content title="Stoner">
      <slot />
      <template #footer>
        <n-button @click="close"> 關閉 </n-button>
        <n-button @click="next"> next </n-button>
      </template>
    </n-drawer-content>
  </n-drawer>
</template>