<script setup>
</script>

<template>
  <div class="flex h-full fixed w-full">
    <div class="flex-auto bg-gray-700">
      <n-watermark
        content="Fitsoft"
        cross
        selectable
        :font-size="16"
        :line-height="16"
        :width="192"
        :height="128"
        :x-offset="12"
        :y-offset="28"
        :rotate="-15"
        class="w-full h-full"
      />
    </div>
    <!-- <div
      class="flex-auto bg-yellow-200 max-w-[768px] w-full relative overflow-y-scroll"
    > -->
    <div class="flex-auto bg-yellow-200 max-w-[1024px] w-full relative">
      <slot />
    </div>
    <div class="flex-auto bg-gray-700">
      <n-watermark
        content="Fitsoft"
        cross
        selectable
        :font-size="16"
        :line-height="16"
        :width="192"
        :height="128"
        :x-offset="12"
        :y-offset="28"
        :rotate="-15"
        class="w-full h-full"
      />
    </div>
  </div>
</template>
