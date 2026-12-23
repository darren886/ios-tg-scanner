<script setup>

import FormInput from "./element/form-input.vue";
import FormColorPicker from "./element/form-color-picker.vue";
import FormCheckbox from "./element/form-checkbox.vue";
// import FormPassword from "./element/form-password.vue";
// import sample from "./element/sample.json";
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
const router = useRouter();

import { useScanner } from "@stores/scanner";
const scanner = useScanner();

const save = () => {
  console.log("設定已儲存");
  window.localStorage.setItem("scannerConfig", JSON.stringify(scanner.config));
  let shopid = scanner.param("txtShopID").value;
  scanner.init();
  router.push({ name: 'PAGE1', params: { shopid: shopid } });
};

const read = () => {
  console.log("讀取設定");
  // let shopid = route.params.shopid;
  // console.log("read shopid", shopid);
  // if (!shopid) {
  //   console.log("請指定店代號");
  //   return;
  // }   
  const str = window.localStorage.getItem("scannerConfig");
  const savedConfig = JSON.parse(str);
  console.log("savedConfig", savedConfig);
  // saveConfig.txtShopID.value = shopid;
  scanner.config = { ...scanner.config, ...(savedConfig || {}) };

};

const main = () => {
  read();
};
main();
</script>

<template>
  <BaseLayout>
    <template #header>
      <n-space>
        <n-icon size="40">
          <SettingsOutline />
        </n-icon>
        <n-h1>設定</n-h1>
      </n-space>
    </template>

    <FormInput :obj="scanner.param('txtTGServHost')" />
    <FormInput :obj="scanner.param('txtTGServApiKey')" />
    <!-- <FormInput :obj="scanner.param('txtShopID')" />
    <FormInput :obj="scanner.param('txtAccessToken')" /> -->
    <FormInput :obj="scanner.param('txtPOSID')" />
    <FormInput :obj="scanner.param('txtPassword')" />

    <FormColorPicker :obj="scanner.param('color1')" />
    <!-- <FormCheckbox :obj="scanner.param('chkOCARD')" /> -->

    <!-- <pre> {{ scanner.config }}</pre> -->


    <template #footer>
      <base-button @click="save">儲存</base-button>
    </template>
  </BaseLayout>
</template>
