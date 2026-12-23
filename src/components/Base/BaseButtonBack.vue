<script setup>
import { useScanner } from "@stores/scanner";
const scanner = useScanner();

</script>
<template>
  <n-button class="back-arrow-button w-[12rem]" size="large" :color="scanner.param('color1').value"><span
      class="pl-4">返回</span></n-button>
</template>
<style lang="css" scoped>
.n-button {
  height: 4rem;
  font-size: 2rem;
}

.back-arrow-button {
  clip-path: polygon(2rem 0, 100% 0, 100% 100%, 2rem 100%, 0 50%);
  padding-left: 1.6rem;
  padding-right: 1.8rem;
}
</style>