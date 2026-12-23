import fits from './lib-fits-front'
import qs from 'qs'

class ApiMpoV2 {
    apikey = null

    constructor(host, apikey) {

        this.apikey = apikey
        this.host = host;
        
        this.option_get = {
            method: "GET",
            url: this.host + "/bk35/v1/mpo-menus",
            headers: {
                "x-api-key": apikey,
                "Content-Type": "application/json; charset=utf-8",
            },
        }

    }

    menus = async () => {
        let option = { ...this.option_get, url: this.host + "/bk35/v1/mpo-menus" }
        // let res = await fits.runAxios(option);
        console.log("menus", option);
        return fits.runAxios(option)
    }


}
export { ApiMpoV2 }