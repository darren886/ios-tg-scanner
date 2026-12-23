<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const currentPage = 4;

const goToHome = () => {
  clearInterval(timer);
  router.push({ name: 'PAGE1' });
};


const seconds = ref(10);
const timer = setInterval(() => {
  if (seconds.value > 0) {
    seconds.value--;
  } else {
    goToHome();
  }
}, 1000);
</script>
<style scoped>
.n-card {
  width: 300px;
  height: 370px;
}
</style>

<template>
  <BaseLayout refresh>
    <template #header>
      <n-h1>交易完成</n-h1>
    </template>
    <div class="w-full animate__fadeInUp animate__animated animate__faster" @click="goToHome">
      <n-space justify="center">

        <n-card title="請索取餐券及發票..." :bordered="false" class="text-center">
          <template #cover>
            <PrinterFilled class="p-10" />
          </template>
          <p>倒數 {{ seconds }} 秒後自動返回首頁</p>
        </n-card>
      </n-space>
    </div>

  </BaseLayout>
</template>
