import { createApp } from 'vue'
import './style.css'
import './assets/css/index.css'
import './assets/css/scrollbar.css'
import App from './App.vue'


// 通用字体
import 'vfonts/Lato.css'
import 'vfonts/FiraCode.css'
import naive from 'naive-ui'
import { createDiscreteApi } from 'naive-ui'

const app = createApp(App)
app.use(naive)

const { message, dialog, notification, loadingBar } = createDiscreteApi([
	'message',
	'dialog',
	'notification',
	'loadingBar'
])

window.$message = message
window.$dialog = dialog
window.$notification = notification
window.$loadingBar = loadingBar

// 使用animate.css
import 'animate.css';
// import 'material-icons/iconfont/material-icons.css';

// 使用router
import router from './router/index'
app.use(router)



// 使用pinia
import { createPinia } from 'pinia'
const pinia = createPinia()
app.use(pinia)



// 使用Vant
import Vant from 'vant';
app.use(Vant)
import zhTW from 'vant/es/locale/lang/zh-TW';
import '@vant/touch-emulator';
import 'vant/lib/index.css'
import { Locale } from 'vant';
Locale.use('zh-TW', zhTW);


// 註冊全域組件 Base

// #1.選擇裝置 :影響寬度(內容置中,左右浮水印)
import DeviceMobile from "./components/Device/DeviceMobile.vue"; //手機 max-width:768
import DevicePC from "./components/Device/DevicePC.vue"; //電腦 max-width:1280
import DeviceFull from "./components/Device/DeviceFull.vue"; //滿版 max-width: 100%
app.component("Device", DeviceMobile);

// #2.選擇版面 :天+內容+地
import Layout011 from "./components/Layout/Layout011.vue"; // body + footer
import Layout110 from "./components/Layout/Layout110.vue"; // header + body
import Layout111 from "./components/Layout/Layout111.vue"; // header + body + footer
app.component("Layout", Layout111);

// #3.Drawer 
import Drawer from "./components/Drawer/Drawer.vue"; // 從天而降
import DrawerRight50 from "./components/Drawer/DrawerRight50.vue"; // 從右往左
app.component("Drawer", Drawer);

// #4.Modal 
import Modal from "./components/Modal/Modal.vue"; // 置中顯示
app.component("Modal", Modal);

// #4.Modal 
import BaseButton from "./components/Base/BaseButton.vue"; // 置中顯示
app.component("BaseButton", BaseButton);

import BaseButtonBack from "./components/Base/BaseButtonBack.vue"; // 置中顯示
app.component("BaseButtonBack", BaseButtonBack);


import BaseLayout from "./components/Base/BaseLayout.vue"; // 版型:天+內容+地 
app.component("BaseLayout", BaseLayout);


// import { BaseButton, BaseTag, BaseQueryDate, BaseMainHeader, BaseDivider, BaseC1, BaseC2, BaseC3, BaseField } from "./components/Lib/Base/Index"
// app.component('BaseButton', BaseButton)
// app.component('BaseTag', BaseTag)
// app.component('BaseQueryDate', BaseQueryDate)
// app.component('BaseMainHeader', BaseMainHeader)
// app.component('BaseDivider', BaseDivider)
// app.component('BaseC1', BaseC1)
// app.component('BaseC2', BaseC2)
// app.component('BaseC3', BaseC3)
// app.component('BaseField', BaseField)


// import HeadBodyFooter from "./components/Flex/HeadBodyFooter.vue"
// import BodyFooter from "./components/Flex/BodyFooter.vue"
// app.component('HeadBodyFooter', HeadBodyFooter)
// app.component('BodyFooter', BodyFooter)

// import { LayoutPage } from "./components/Layout/Index"
// app.component('LayoutPage', LayoutPage)

// 使用icons
import { GameControllerOutline, GameController, ArrowBack, Add, Remove, ClipboardSharp, ArrowDownCircle, RestaurantSharp, People, SettingsOutline } from "@vicons/ionicons5";
app.component('GameControllerOutline', GameControllerOutline)
app.component('GameController', GameController)
app.component('IconArrowBack', ArrowBack)
app.component('IconAdd', Add)
app.component('IconRemove', Remove)
app.component('IconClipboardSharp', ClipboardSharp)
app.component('ArrowDownCircle', ArrowDownCircle)
app.component('RestaurantSharp', RestaurantSharp)
app.component('People', People)
app.component('SettingsOutline', SettingsOutline)

import { HandFinger, ArrowNarrowRight, Home, Refresh } from "@vicons/tabler";
app.component('HandFinger', HandFinger)
app.component('ArrowNarrowRight', ArrowNarrowRight)
app.component('Home', Home)
app.component('Refresh', Refresh)


import { MdTime } from "@vicons/ionicons4";
app.component('IconMdTime', MdTime)

import { CloudUploadOutlined, DeliveryDiningRound, ShoppingBagOutlined, ArrowRightAltRound } from "@vicons/material";
app.component('CloudUploadOutlined', CloudUploadOutlined)
app.component('DeliveryDiningRound', DeliveryDiningRound)
app.component('ShoppingBagOutlined', ShoppingBagOutlined)
app.component('ArrowRightAltRound', ArrowRightAltRound)


import { ArrowRightOutlined, PrinterFilled } from "@vicons/antd";
app.component('ArrowRightOutlined', ArrowRightOutlined)
app.component('PrinterFilled', PrinterFilled)

import { HandPointUpRegular } from "@vicons/fa";
app.component('HandPointUpRegular', HandPointUpRegular)


app.mount('#app')