
<script setup>
const show = () => {
  console.log("my button.show()")
};
// 第二步：暴露方法
defineExpose({ show });
</script>
<template>
  <n-button>1</n-button>
  <n-button>2</n-button>
  <n-button>3</n-button>
</template>