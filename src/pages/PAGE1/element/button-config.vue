<script setup>
import vant from "@js/lib-vant.js";
import { useRoute, useRouter } from "vue-router";
const router = useRouter();
const route = useRoute();
import { useScanner } from "@stores/scanner";
const scanner = useScanner();
import { ref } from "vue";
const password = ref("");

const showModal = ref(false);

const count = ref(0);

const handleClick = () => {
    password.value = "";
    // count.value++;
    // if (count.value >= 2) {
    showModal.value = true;
    //     count.value = 0; // Reset the counter after showing the modal
    // }
};

const goToConfigPage = () => {
    if (password.value === "0800666811") return router.push({ name: 'CONFIG' }); //super password
    if (password.value === "") return vant.msg("不允許空密碼");
    if (password.value !== scanner.config.txtPassword.value) return vant.msg("密碼錯誤");
    router.push({ name: 'CONFIG' });

};

setInterval(() => {
    count.value = 0; // Reset the counter every 5 seconds
}, 1 * 1000);

</script>
<template>

    <n-icon size="24" class="footer-config-icon" @click="handleClick">
        <SettingsOutline />
    </n-icon>

    <n-modal v-model:show="showModal" style="width:400px;height:260px">
        <n-card style="width: 400px; height: 600px;">
            <!-- <n-flex> -->
            <n-space>
                <n-icon size="24">
                    <SettingsOutline />
                </n-icon>
                <n-h3>本機設定</n-h3>
                <n-divider />
                <n-input class="mb-4" v-model:value="password" size="large" placeholder="登入密碼" />
                <n-button size="large" secondary @click="goToConfigPage">確認</n-button>
            </n-space>
            <!-- </n-flex> -->
            <!-- <template #header>
                <n-space>
                    <n-icon size="24">
                        <SettingsOutline />
                    </n-icon>
                    <n-h3>本機設定</n-h3>
                </n-space>
            </template> -->
        </n-card>
    </n-modal>

</template>
