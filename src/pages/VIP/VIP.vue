<script setup>
import vant from "@js/lib-vant.js";
import BnoInput from "./element/BnoInput.vue";

import { ref } from "vue";
import { useRouter } from "vue-router";
const router = useRouter();

import { useOcard } from "../../stores/ocard";
const ocard = useOcard();

import { useScanner } from "../../stores/scanner";
const scanner = useScanner();

import { useOrder } from "../../stores/order";
const order = useOrder();

const goPrevPage = () => {
  router.back();
};

const goNextPage = () => {
  router.push({ name: 'PAGE3' });
};


const getProfile = async (cell = "", user_id = "") => {
  try {
    let profile = null;
    let ocard = useOcard();
    let res = await ocard.getProfile(cell, user_id);

    if (res.code != 500) throw (res.msg); //500 代表成功，其他都是失敗

    profile = res.data.user;
    return profile;

  } catch (error) {
    vant.msg(error.toString());
    return null;
  }
};

const next = async (cell) => {
  try {
    order.cell = "";
    order.profile = null;
    // let profile = await getProfile(cell);
    // if (!profile) return;
    order.cell = cell;
    // order.profile = profile;
    goNextPage();
  } catch (error) {
    console.log(error.toString(), "失敗");
  }
};

const cancel = () => {
  console.log("BnoInput cancel");
};

</script>

<template>
  <BaseLayout refresh>
    <template #header>
      <n-h1>請輸入會員手機</n-h1>
    </template>

    <BnoInput @yes="next" @cancel="cancel" />

    <template #footer>
      <base-button-back @click="goPrevPage" />
    </template>
  </BaseLayout>
</template>
