import { defineStore } from 'pinia'
import { ApiMpoV2 } from "../js/api-class-mpov2"
import fits from '../js/lib-fits-front'
import vant from '../js/lib-vant'
import moment from 'moment'


export const useMPOV2 = defineStore('mpov2', {
    state: () => ({
        host: "",
        apikey: "",
        menu: null,
        menuitem: [],
    }),
    actions: {
        async init(host, apikey) {
            try {
                // console.log("menu.init", shopid)
                vant.loading()
                this.host = host
                this.apikey = apikey
                this.useMPOV2 = new ApiMpoV2(this.host, this.apikey)
                this.menuitem = [];
                let res = await this.useMPOV2.menus()
                console.log("res", res)
                this.menu = res
                this.menuitem = res.menuitem || []
                // this.extitem = res.extitem
                // this.exttype = res.exttype
                // this.exttype = fixExttype(this.exttype)
                // console.log("this.exttype", this.exttype)
                // this.exttype = fixExttypeStopSale(this.exttype, this.extitem)


                //   {{ fits.moment().weekday() }}
                // this.extgroup = res.extgroup
                // this.menuitem = res.menuitem
                // this.config = res.config
                // this.opentime = res.opentime
                // console.log("menu.init finish")
            } catch (error) {
                // window.location.href = "/ERROR/404";
                console.log("mpov2.init()", error)
            } finally {
                vant.clearLoading()
            }
        },
    },
});
