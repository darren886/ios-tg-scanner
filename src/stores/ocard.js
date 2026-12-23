import { defineStore } from 'pinia'
import apiOcard from "../js/api-ocard"
import fits from '../js/lib-fits-front'
import vant from '../js/lib-vant'

export const useOcard = defineStore("ocard", {
    state: () => ({
        // CorpList: [],
        // CustData: [],
    }),
    actions: {
        async getProfile(cell = "", user_id = "") {
            try {
                vant.loading()
                let data = await apiOcard.getProfile(cell, user_id);
                return data;
            } catch (error) {
                console.log("ocard.getProfile()", error)
            } finally {
                vant.clearLoading()
            }
        },
    },
});