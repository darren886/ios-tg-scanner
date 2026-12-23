<script setup>
import moment from "moment";
const props = defineProps({
  obj: {
    type: Object,
    default: null,
  },
  label: {
    type: String,
    default: "",
  },
});

const handleClose = () => {
  props.obj.value = "";
};

const add30 = (pTimeb) => {
  let time = moment();
  if (moment(pTimeb).isValid()) time = moment(pTimeb);
  time = time.add(30, "m");
  props.obj.value = time.format("YYYY-MM-DD HH:mm");
};

</script>
<template>
  <n-form-item :label="obj.label" v-if="obj">
    <n-space>
      <n-button secondary type="success" @click="add30(obj.value)">{{
        label
      }}</n-button>
      <n-tag
        closable
        type="error"
        @close="handleClose"
        size="large"
        v-if="obj.value"
      >
        {{ obj.value }}
      </n-tag>
    </n-space>
  </n-form-item>
</template>
