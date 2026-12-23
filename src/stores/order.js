import { defineStore } from 'pinia'
import apiOrder from "../js/api-order"
import fits from '../js/lib-fits-front'
import vant from '../js/lib-vant'

export const useOrder = defineStore("order", {
    state: () => ({
        profile: null,
        cell: "",
        tgv2ApiKey: "",
    }),
    actions: {
        async FinishOrder(shopid = "", orderno = "", posid = "") {
            try {
                vant.loading("訂單處理中...")
                let data = await apiOrder.FinishOrder(this.tgv2ApiKey, shopid, orderno, posid, this.cell || "");
                return data;
            } catch (error) {
                console.log("order.FinishOrder()", error)
                throw error
            } finally {
                vant.clearLoading()
            }
        },
    },
});