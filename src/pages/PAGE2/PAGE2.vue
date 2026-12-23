<script setup>
import { useRouter } from "vue-router";
import ocardImg from "../../assets/ocard.png";

const router = useRouter();
const currentPage = 2;

const goPrevPage = () => {
  router.push({ name: 'PAGE1' });
};

const goNextPage = () => {
  router.push({ name: 'PAGE3' });
};

const goToVIP = () => {
  router.push({ name: 'VIP' });
};

</script>

<template>
  <BaseLayout refresh>
    <template #header>
      <n-h1>是否有加入OCARD會員?</n-h1>
    </template>

    <div class="w-full animate__fadeInUp animate__animated animate__faster">
      <n-space justify="center">
        <n-card class="text-center mx-10" @click="goToVIP">
          <template #cover>
            <img :src="ocardImg" alt="OCARD">
          </template>
          <base-button text>是</base-button>
        </n-card>

        <n-card class="text-center mx-10" @click="goNextPage">
          <template #cover>
            <ArrowRightOutlined class="p-10" color="#aaa" />
          </template>
          <base-button text>否</base-button>
        </n-card>
      </n-space>
    </div>

    <template #footer>
      <base-button-back @click="goPrevPage" />
    </template>
  </BaseLayout>

</template>

<style scoped>
.n-card {
  width: 20rem;
  height: 26rem;
}

</style>