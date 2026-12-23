<template></template>
  
<script >
import { useMessage, useDialog, useModal } from "naive-ui";
import { defineComponent } from "vue";
// import { version } from "vue";

// console.log(version);
// content
export default defineComponent({
  setup() {
    window.$message = useMessage(); // 关键代码
    window.$dialog = useDialog(); // 关键代码
    // window.$modal = useModal(); // 关键代码
  },
});
</script>


