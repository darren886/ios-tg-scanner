import fits from './lib-fits-front'
import qs from 'qs'

// let apikey = "2222";

// const option_post = {
//     method: "POST",
//     headers: {
//         // "x-api-key": apikey,
//         // "authorization": apikey,
//         // "x-api-key": apikey,
//     },
// }

// const getProfile = async () => {
//     let data = new FormData();
//     data.append('uid', '12720');
//     data.append('token', 'ROI1UoqNB4tft6RLcmtL');
//     data.append('user_id', '-uMTU5MzUxMS0xNzgzMzMxOTI1-dcb');

//     let option = { ...option_post, url: `/api2`, data: data };

//     console.log("option:", option);
//     return fits.runAxios(option);
// }



const getProfile = async (cell = "", user_id = "") => {
    let data = new FormData();
    data.append('uid', '12720');
    data.append('token', 'ROI1UoqNB4tft6RLcmtL');
    if (cell !== "") data.append('cell', cell);
    if (user_id !== "") data.append('user_id', user_id);

    let config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: 'https://api.ocard.co/api2/getProfile',
        headers: {
            'Content-Type': 'multipart/form-data; boundary=<calculated when request is sent>',
        },
        data: data
    };
    return await fits.runAxios(config);
}

export default {
    getProfile,
}