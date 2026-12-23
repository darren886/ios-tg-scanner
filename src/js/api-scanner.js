import fits from './lib-fits-front'
import qs from 'qs'


const getAccess = async (shopid = "", token = "") => {

    let options = {
        method: 'post',
        headers: {
            'Authorization': `Bearer ${token}`,
            "Content-Type": "application/json; charset=utf-8",
        },
        url: `/scanner/v1/${shopid}/access/get`,
    };
    // console.log("options", options);

    return fits.runAxios(options);
}

export default {
    getAccess,
}