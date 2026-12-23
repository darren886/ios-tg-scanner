<script setup>
import fits from "@js/lib-fits-front.js";
import { ref } from "vue";

const props = defineProps({
  obj: {
    type: Object,
    default: null,
  },
  cols: {
    type: Array,
    default: null,
  },
});
</script>
<template>
  <n-form-item :label="obj.label" v-if="obj">
    <n-radio-group v-model:value="obj.value">
      <n-space>
        <n-radio v-for="c in cols" :key="c" :value="c" :label="c" />
      </n-space>
    </n-radio-group>
  </n-form-item>
</template>
