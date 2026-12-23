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
  </div>
  <!-- </n-form-item> -->
</template>
