import { createRouter, createWebHistory } from 'vue-router'
import ADD from '../pages/ADD/ADD.vue'
import SCANNER from '../pages/SCANNER/SCANNER.vue'
import PAGE1 from '../pages/PAGE1/PAGE1.vue'
import PAGE2 from '../pages/PAGE2/PAGE2.vue'
import PAGE3 from '../pages/PAGE3/PAGE3.vue'
import PAGE4 from '../pages/PAGE4/PAGE4.vue'
import PAGE5 from '../pages/PAGE5/PAGE5.vue'
import PAGE6 from '../pages/PAGE6/PAGE6.vue'
import PAGE7 from '../pages/PAGE7/PAGE7.vue'

import CONFIG from '../pages/CONFIG/CONFIG.vue'
import VIP from '../pages/VIP/VIP.vue'
import E404 from '../pages/E404/index.vue'

const routes = [
    // { path: '/', name: 'ADD', component: ADD },
    { path: '/', name: 'PAGE1', component: PAGE1 },
    { path: '/page2', name: 'PAGE2', component: PAGE2 },
    { path: '/page3', name: 'PAGE3', component: PAGE3 },
    { path: '/page4', name: 'PAGE4', component: PAGE4 },
    { path: '/page5', name: 'PAGE5', component: PAGE5 },
    { path: '/page6', name: 'PAGE6', component: PAGE6 },
    { path: '/page7', name: 'PAGE7', component: PAGE7 },
    { path: '/config', name: 'CONFIG', component: CONFIG },
    { path: '/vip', name: 'VIP', component: VIP },
    // { path: '/login', name: 'Login', component: Login },
    // { path: '/', name: 'V1', component: V1 },
    // { path: '/test', name: 'Test', component: Test },
    // { path: '/:id', name: 'Forms', component: Forms },
    // { path: '/RMT0101', name: 'RMT0101', component: RMT0101 },
    // { path: '/RMT0102', name: 'RMT0102', component: RMT0102 },
    // { path: '/RMT0201', name: 'RMT0201', component: RMT0201 },
    // { path: '/RMT0202', name: 'RMT0202', component: RMT0202 },
    // { path: '/RMT0301', name: 'RMT0301', component: RMT0301 },
    // { path: '/RMT0302', name: 'RMT0302', component: RMT0302 },
    // { path: '/HQ0208', name: 'HQ0208', component: HQ0208 },
    // { path: '/HQ0209', name: 'HQ0209', component: HQ0209 },
    { path: '/ERROR/404', name: 'E404', component: E404 },
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router