<script setup>
import vant from "@js/lib-vant.js";
import { isGuiNumberValid } from "taiwan-id-validator";
import { nextTick, ref, onUnmounted } from "vue";
const emit = defineEmits(["yes", "cancel"]);
const input = ref("09");
const disabled = ref(false);

const list = ref(Array.from("7894561230"))
const props = defineProps({
  // title: {
  //   type: String,
  //   default: "請輸入統編 (共10碼)",
  // },
  // txtBtnY: {
  //   type: String,
  //   default: "確認",
  // },
  // txtBtnN: {
  //   type: String,
  //   default: "返回",
  // },
});


const kb_listen = (e) => {
  if (list.value.includes(e.key)) return add(e.key);

  setTimeout(() => {
    if (e.key == "Enter") {
      next();
    }
  }, 10);
};

const main = () => {
  document.addEventListener("keydown", kb_listen);
}
main();

const add = async (str) => {
  if (input.value.length == 10) {
    return;
  }
  input.value += str;
}

const del = async () => {
  input.value = input.value.substr(0, input.value.length - 1);
}

const clear = () => {
  input.value = "09";
}

const next = async () => {
  try {
    disabled.value = true;
    document.removeEventListener("keydown", kb_listen);
    // let checked = isGuiNumberValid(input.value, true);
    // if (!checked) return await vant.msg("統編檢查錯誤，請重新輸入", input.value);
    emit('yes', input.value);
  } catch (error) {

  } finally {
    disabled.value = false;
    document.addEventListener("keydown", kb_listen);
  }
}

onUnmounted(() => {
  document.removeEventListener("keydown", kb_listen);
})
</script>
<style lang="css" scoped>
.n-grid .n-button {
  font-size: 2rem;
  height: 5rem;
  /* width: 100%; */
}

.n-button {
  width: 100%;
}
</style>

<template>

  <div class="text-center pb-4 text-[3rem] tracking-[1rem]">{{ input }}</div>

  <!-- <n-space justify="center" class="py-4">
    <n-grid x-gap="12" :cols="11">
      <n-gi v-for="n in [0,9,1,2,'-',3,4,5,6,7,8]" :key="n">
        <n-button style="font-size:4rem;height:7rem;" tertiary>
          {{ n }}
        </n-button>
      </n-gi>
    </n-grid>
  </n-space> -->

  <div class="mx-auto w-[40rem] max-w-full text-center">
    <n-grid x-gap="12" y-gap="12" :cols="3"
      class="px-10 max-w-20 text-center animate__fadeInUp animate__animated animate__faster">
      <n-gi v-for="c in list" :key="c">
        <n-button type="info" secondary @click="add(c)">
          {{ c }}
        </n-button>
      </n-gi>
      <n-gi>
        <base-button secondary @click="clear()">清除</base-button>
      </n-gi>
      <n-gi>
        <!-- <n-button secondary type="error" @click="del()">
        <template #icon>
          <n-icon size="28">
            <IconArrowBack />
          </n-icon>
        </template>
</n-button> -->

        <base-button @click="next()" :disabled="disabled">確認</base-button>
      </n-gi>
      <!-- <n-gi span="3">
      <base-button h2 @click="next()" :disabled="disabled">確認</base-button>
    </n-gi> -->
    </n-grid>
  </div>

</template>
