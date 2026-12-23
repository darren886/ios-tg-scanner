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
    <n-checkbox v-model:checked="obj.value">
      {{ obj.label }}
    </n-checkbox>
    
    <div class="pt-1">
      <n-input v-model:value="obj.remark" placeholder="備註說明" class="" />
    </div>
  </div>

  <!-- <n-form-item :label="obj.label" v-if="obj"> -->
  <!-- </n-form-item> -->
  <!-- </n-form-item> -->
</template>
