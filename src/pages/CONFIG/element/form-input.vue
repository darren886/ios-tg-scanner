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
    <n-input v-model:value="obj.value" :placeholder="obj.remark"  size="large"/>
  </n-form-item>
</template>
