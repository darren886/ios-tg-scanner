<script setup>
import { useMENU } from "@stores/menu";
const menu = useMENU();

import { useUpload } from "@stores/upload";
const upload = useUpload();

import { ref, onMounted } from "vue";
const visible = ref(false);
const show = async () => {
  await upload.load();
  visible.value = true;
};

const props = defineProps({
  src: {
    type: String,
    default: "",
  },
});

onMounted(async () => {});

const list = () => {
  return upload.images.map((r) => {
    return r;
  });
};

const select = (image) => {
  emit("pick", image);
  visible.value = false;
};

const emit = defineEmits(["pick"]);

const used = (src) => {
  try {
    let extitem = menu.extitem;
    let exttype = menu.exttype;
    let find = null;
    if (extitem) find = extitem.find((r) => r.imgfile == src);
    if (find) return true;
    if (exttype) find = exttype.find((r) => r.imgfile == src);
    if (find) return true;
    return false;
  } catch (error) {
    console.log(error);
    return false;
  }
};
</script>
<template>
  <n-space>
    <n-image
      width="100"
      lazy
      :src="'../../' + src"
      v-if="src != ''"
      preview-disabled
    />
    <BaseButton @click="show" secondary>選擇圖片</BaseButton>
  </n-space>

  <BaseModal v-model:show="visible" title="選擇圖片">
    <div class="pb-2">
      <BaseButton @click="select('')" secondary>清除選擇</BaseButton>
    </div>
    <n-space>
      <n-image
        v-for="(img, index) in list()"
        :key="index"
        width="150"
        lazy
        preview-disabled
        :src="'../../' + img"
        @click="select(img)"
        :class="[used(img) ? 'brightness-50' : '']"
      >
      </n-image>
    </n-space>
  </BaseModal>
</template>