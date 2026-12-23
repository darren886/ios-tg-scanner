
<template>
  <div class="flex flex-col h-full">
    <div class="flex-none bg-gray-100 h-12">
      <slot name="header" />
    </div>
    <div class="flex-auto bg-white overflow-y-auto overflow-x-hidden">
      <slot />
    </div>
    <div class="flex-none bg-gray-100 h-12">
      <slot name="footer" />
    </div>
  </div>
</template>