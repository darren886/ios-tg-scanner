import { defineStore } from 'pinia'
// import apiOcard from "../js/api-ocard"
import apiScanner from "../js/api-scanner"
import fits from '../js/lib-fits-front'
import vant from '../js/lib-vant'
import sample from "./sample.json"



export const useScanner = defineStore("scanner", {
    state: () => ({
        config: null,
        shopid: "",
        accessToken: "",
        tgv2ApiKey: "",
    }),
    actions: {
        async init() {
            const str = window.localStorage.getItem("scannerConfig");
            const savedConfig = JSON.parse(str);
            this.config = { ...sample, ...(savedConfig || {}) };
            this.shopid = this.config.txtShopID.value;
            this.accessToken = fits.str(this.config.txtAccessToken.value);
            // await this.initAccessToken();
        },
        param(id) {
            if (!this.config) return null
            if (!Object.hasOwn(this.config, id)) return null
            return this.config[id];
        },
        async initAccessToken() {
            this.tgv2ApiKey = "";
            let res = await apiScanner.getAccess(this.shopid, this.accessToken);
            this.tgv2ApiKey = fits.str(res.ApiKeyTGV2);
        },

    },
});