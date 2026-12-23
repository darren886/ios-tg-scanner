<script setup>
const props = defineProps({
  obj: {
    type: Object,
    default: null,
  },
});
</script>
<template>
  <div class="pb-6" v-if="obj">
    <n-space justify="space-between">
      {{ obj.label }}
      <n-switch v-model:value="obj.value" size="large"></n-switch>
    </n-space>

    <div class="pt-1">
      <n-input
        v-model:value="obj.remark"
        placeholder="備註說明"
        :disabled="!obj.value"
      />
    </div>
  </div>
</template>
