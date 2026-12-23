<script setup>
import { useScanner } from "@stores/scanner";
const scanner = useScanner();

</script>
<template>
  <n-button size="large" :color="scanner.param('color1').value">
    <slot />
  </n-button>
</template>
<style lang="css" scoped>
.n-button {
  height: 4rem;
  font-size: 1.6rem;
}
</style>