import moment from 'moment'
import axios from "axios"
import lodash from "lodash"
// 使用 Capacitor 原生網路請求，避免 iOS WebView CORS/Preflight 造成的 Network Error
import { Capacitor, CapacitorHttp } from '@capacitor/core'
// import path from "path"


const orderBy = (pData, pKeys = [], orders = []) => {
    //orders = asc || desc
    return lodash.orderBy(pData, pKeys, orders)
}

// 判斷是否為完整的 http/https URL
const isAbsoluteHttpUrl = (url = "") => /^https?:\/\//i.test(url)

// 判斷是否在原生平台（iOS/Android），Web 端會是 false
const isNativePlatform = () => {
    try {
        return Capacitor.isNativePlatform()
    } catch (error) {
        return false
    }
}

// 原生請求：在 Capacitor 原生環境中繞過 WebView CORS 限制
const runNativeHttp = async(pOption) => {
    const option = pOption || {}
    const method = (option.method || "GET").toUpperCase()
    const timeout = Number(option.timeout || 0)
    const response = await CapacitorHttp.request({
        url: option.url,
        method,
        headers: option.headers || {},
        params: option.params,
        data: option.data,
        connectTimeout: timeout > 0 ? timeout : undefined,
        readTimeout: timeout > 0 ? timeout : undefined,
    })

    // 盡量沿用 axios validateStatus 行為
    const validateStatus = typeof option.validateStatus === "function"
        ? option.validateStatus
        : ((status) => status >= 200 && status < 300)

    // 非 2xx 時，包成接近 axios 的錯誤結構，讓既有呼叫端不需大改
    if (!validateStatus(response.status)) {
        const error = new Error(`Request failed with status code ${response.status}`)
        error.name = "AxiosError"
        error.code = "ERR_BAD_RESPONSE"
        error.response = {
            data: response.data,
            status: response.status,
            headers: response.headers,
            config: option,
        }
        error.config = option
        throw error
    }

    return response.data
}

const runAxios = async(pOption) => {
    return new Promise(async(resolve, reject) => {
        // 只有「原生平台 + 絕對 URL」才改走 CapacitorHttp
        // 其餘情境（例如 Vite dev proxy 的相對路徑）維持原本 axios 行為
        if (isNativePlatform() && isAbsoluteHttpUrl(pOption?.url)) {
            try {
                const data = await runNativeHttp(pOption)
                resolve(data)
                return
            } catch (error) {
                reject(error)
                return
            }
        }

        axios(pOption)
            .then((response) => {
                resolve(response.data)
            })
            .catch((error) => {
                reject(error)
            })
    })
}

const uuid = () => {
    return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c =>
        (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
    );
}

const now = () => {
    return moment().format("YYYY-MM-DD HH:mm:ss");
}

const today = () => {
    return moment().format("YYYY-MM-DD");
}

const cdate = (timestamp) => {
    return moment(timestamp).format("YYYY-MM-DD");
}


const str = (value) => {
    try {
        if (value == undefined) return ""
        if (value == null) return ""
        return value.toString().trim()
    } catch (error) {
        return ""
    }
}

const quot = (value, len = 0) => {
    if (len > 0) value = value.substring(0, len)
    return "'" + str(value) + "'"
}

const val = (value) => {
    try {
        let output = Number(str(value))
        if (isNaN(output)) return 0
        return output
    } catch (error) {
        return 0
    }
}

const sum = (jsonArray, key) => {
    if (jsonArray == undefined) { return ""; }
    if (jsonArray.length == 0) { return 0; }
    jsonArray.map(r => r[key] = val(r[key]))
    var sum = jsonArray.map(r => r[key]).reduce((sum, qty) => sum + val(qty));
    sum = Number(sum);
    return sum;
}

const nl2br = (text) => {
    text = text.toString();
    return text.replaceAll("\n", "<br/>");
}

const pre = (data) => {
    return JSON.stringify(data, null, 4)
}

const money = (num) => { //三位一撇
    num = val(num)
    let str = num.toString();
    let reg =
        str.indexOf(".") > -1 ? /(\d)(?=(\d{3})+\.)/g : /(\d)(?=(?:\d{3})+$)/g;
    return str.replace(reg, "$1,");
};

const groupBy = (pData, pKeys, pSums = []) => { //使用lodash
    try {
        if (typeof(pKeys) == "string") pKeys = [pKeys];
        if (typeof(pSums) == "string") pSums = [pSums];
        // console.log(pKeys, pSums)
        let res = lodash.groupBy(pData, (row) => pKeys.map(k => { return row[k] }));
        // console.log("依帶入的Keys分群組", res)
        let newData = lodash.map(res, (r) => {
            let row = {};
            pKeys.map(k => { row[k] = r[0][k] });
            pSums.map(k => { row[k] = lodash.sumBy(r, (r1) => val(r1[k])) }); //依帶入的欄位加總
            row["rowCount"] = r.length;
            // console.log("群組&加總完成的行", row)
            return row;
        });
        // console.log("群組後合計" + newData.length + "筆", newData)
        return newData;
    } catch (error) {
        console.log(error)
        return pData
    }
}


const MonthToDateAll = (pOpMonth) => {
    let monthDate = [];
    let monthStart = moment(pOpMonth, "YYYY-MM-DD").startOf('month').toDate().valueOf();
    let monthEnd = moment(pOpMonth, "YYYY-MM-DD").endOf('month').toDate().valueOf();
    for (let dateV = monthStart; dateV <= monthEnd; dateV = moment(dateV).add(1, 'd').toDate().valueOf()) {
        monthDate.push(moment(dateV).format("YYYY-MM-DD"));
    }
    return monthDate;
}
export default {
    now,
    today,
    str,
    quot,
    val,
    sum,
    uuid,
    runAxios,
    nl2br,
    cdate,
    pre,
    money,
    MonthToDateAll,
    groupBy,
    orderBy
}