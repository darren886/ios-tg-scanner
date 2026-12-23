import { defineStore } from 'pinia'
import { ApiTgServ } from "../js/api-class-tgserv"
import fits from '../js/lib-fits-front'
import vant from '../js/lib-vant'
import moment from 'moment'


export const useTGSERV = defineStore('tgserv', {
    state: () => ({
        host: "",
        apikey: "",
        TGSERV: null,
    }),
    actions: {
        async init(host, apikey) {
            try {
                vant.loading()
                this.host = host
                this.apikey = apikey
                this.TGSERV = new ApiTgServ(this.host, this.apikey)

            } catch (error) {
                console.log("tgserv.init()", error)
            } finally {
                vant.clearLoading()
            }
        },
        async redeem(posid, orderno) {
            try {
                vant.loading()
                let res = await this.TGSERV.redeem(posid, orderno)
                return res
            } catch (error) {
                console.log("tgserv.redeem()", error)
                throw error
            } finally {
                vant.clearLoading()
            }
        },
    },
});
