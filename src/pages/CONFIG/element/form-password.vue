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
    <n-input type="password" show-password-on="click" v-model:value="obj.value" size="large" />
  </n-form-item>
</template>
