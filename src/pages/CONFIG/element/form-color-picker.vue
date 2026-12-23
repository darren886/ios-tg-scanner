<script setup>
const props = defineProps({
  obj: {
    type: Object,
    default: null,
  },
});
</script>
<template>
  <n-form-item :label="obj.label" v-if="obj">
    <n-color-picker v-model:value="obj.value" :show-alpha="false" :modes="['hex']"  size="large"/>
  </n-form-item>
</template>
