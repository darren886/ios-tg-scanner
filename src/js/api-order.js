import fits from './lib-fits-front'
import qs from 'qs'

const FinishOrder = async (tgv2ApiKey, shopid, orderno, posid, cell = "") => {

    const option_post = {
        method: "POST",
        headers: {
            "x-api-key": tgv2ApiKey,
            "Content-Type": "application/json; charset=utf-8",
        },
    }

    let data = {
        "posid": posid,
        "cell": cell
    }

    // let query = { "posid": "001", itemname: itemname }
    // let option = { ...option_post, url: `/order/v1/${shopId}/finish_pos_order/${orderNo}/?` + qs.stringify(query) };
    let option = { ...option_post, url: `/order/v1/${shopid}/finish_pos_order/${orderno}`, data: data };

    console.log(option);
    return fits.runAxios(option);
}

export default {
    FinishOrder,
}