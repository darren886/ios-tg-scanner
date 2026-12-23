<script setup>
const props = defineProps({
  obj: {
    type: Object,
    default: null,
  },
});
</script>
<template>
  <!-- <n-form-item> -->
  <div class="pb-6" v-if="obj">
    <n-space justify="space-between">
      <span class="text-lg">{{ obj.label }}</span>
      <n-switch
        v-model:value="obj.value"
        size="large"
      ></n-switch>
    </n-space>
    <!-- <span v-if="obj.value==true">{{ obj.remark }}</span> -->
  </div>
  <!-- </n-form-item> -->
</template>
