import fits from './lib-fits-front'
import qs from 'qs'
class ApiMenu {
    shopid = null
    apikey = null

    constructor(shopid, apikey) {

        this.shopid = shopid
        this.apikey = apikey
        this.host = import.meta.env.VITE_MENUAPI_HOST;

        this.option_get = {
            method: "GET",
            url: this.host + "/menu/v1/{{shopid}}/menus",
            headers: {
                "x-api-key": apikey,
                "Content-Type": "application/json; charset=utf-8",
            },
        }

        // this.option_post = {
        //     method: "POST",
        //     url: "/menu/v1/{{shopid}}/menus",
        //     headers: {
        //         "x-api-key": apikey,
        //         "Content-Type": "application/json; charset=utf-8",
        //     },
        // }
    }

    menus = async () => {
        let option = { ...this.option_get, url: this.host + "/menu/v1/" + this.shopid + "/menus" }
        // let res = await fits.runAxios(option);
        console.log("menus", option);
        return fits.runAxios(option)
    }

    menuc = async () => {
        let option = { ...this.option_get, url: this.host + "/menu/v1/" + this.shopid + "/menuc" }
        // let res = await fits.runAxios(option);
        // console.log("menuc", res);
        return fits.runAxios(option)
    }

    itemc = async (typeno, itemname) => {
        let query = { typeno: typeno, itemname: itemname }
        let option = { ...this.option_get, url: this.host + "/menu/v1/" + this.shopid + "/itemc?" + qs.stringify(query) }
        // console.log(JSON.stringify(option))
        // let res = await fits.runAxios(option);
        // console.log("itemc", res);
        return fits.runAxios(option)
    }


}
export { ApiMenu }