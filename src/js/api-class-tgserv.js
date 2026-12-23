import fits from './lib-fits-front'
import qs from 'qs'

class ApiTgServ {
    apikey = null

    constructor(host, apikey) {

        this.apikey = apikey
        this.host = host;

        this.options = {
            method: "POST",
            // url: this.host + "/bk35/v1/mpo-menus",
            headers: {
                "x-api-key": apikey,
                "Content-Type": "application/json; charset=utf-8",
            },
        }

    }

    redeem = async (posid, orderno) => {
        let options = { ...this.options, url: this.host + `/tgserv/v1/${posid}/${orderno}/redeem` }
        // let res = await fits.runAxios(option);
        console.log("redeem", options);
        return fits.runAxios(options)
    }


}
export { ApiTgServ }