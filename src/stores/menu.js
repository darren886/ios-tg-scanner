import { defineStore } from 'pinia'
import { ApiMenu } from "../js/api-class-menu"
import fits from '../js/lib-fits-front'
import vant from '../js/lib-vant'
import moment from 'moment'


export const useMENU = defineStore('menu', {
    state: () => ({
        apikey: null,
        shopid: null,
        exttype: null,
        extitem: null,
        // extgroup: null,
        menuitem: null,
        config: null,
        opentime: null,
        useAPIMENU: null,
    }),
    actions: {
        async init(shopid, apikey) {
            try {
                // console.log("menu.init", shopid)
                vant.loading()
                this.apikey = apikey
                this.shopid = shopid
                this.useAPIMENU = new ApiMenu(this.shopid, this.apikey)
                let res = await this.useAPIMENU.menus()
                console.log("res", res)
                this.extitem = res.extitem
                this.exttype = res.exttype
                this.exttype = fixExttype(this.exttype)
                console.log("this.exttype", this.exttype)
                // this.exttype = fixExttypeStopSale(this.exttype, this.extitem)


                //   {{ fits.moment().weekday() }}
                // this.extgroup = res.extgroup
                this.menuitem = res.menuitem
                this.config = res.config
                this.opentime = res.opentime
                // console.log("menu.init finish")
            } catch (error) {
                // window.location.href = "/ERROR/404";
                console.log("menu.init()", error)
            } finally {
                vant.clearLoading()
            }
        },
        param(id) {
            try {
                if (!this.config) return ""
                if (this.config[id] == undefined) return ""
                return this.config[id].value;
            } catch (error) {
                return ""
            }
        },
        paramRemark(id) {
            try {
                if (!this.config) return ""
                if (this.config[id] == undefined) return ""
                return this.config[id].remark;
            } catch (error) {
                return ""
            }
        },
        async itemc(typeno, itemname) {
            try {
                vant.loading()
                let data = await this.useAPIMENU.itemc(typeno, itemname)
                console.log("menu.itemc", data)
                return data
            } catch (error) {
                console.log("menu.itemc()", error)
            } finally {
                vant.clearLoading()
            }
        },
    },
});

const updateExtgroup = (array) => {
    array.map(r => {
        r.options.map(r1 => {
            if (r1.DefaultQty == undefined) r1.DefaultQty = "0"
            r1.Price1 = fits.str(r1.Price1)
            r1.Qty = fits.str(r1.Qty)
            r1.DefaultQty = fits.str(r1.DefaultQty)
        })
    })
    return array
}
const fixExttype = (pArray) => {
    if (pArray == undefined) return [];
    let output = [];
    let weekday = moment().weekday();
    const hhmm = moment().format("HHmm");
    output = pArray.filter(r => r.saleWeek.includes(weekday))
    output.forEach(r => {
        if (r.saleTime.length == 9) {
            const timeb = r.saleTime.substring(0, 4)
            const timee = r.saleTime.substring(5, 9)
            console.log("T:", timeb, timee)
            if (hhmm < timeb || hhmm > timee) r.saleTime = "XXXX-XXXX"
        }
    });
    output = output.filter(r => r.saleTime != "XXXX-XXXX") //可售時間檢查

    return output
}

// const fixExttypeStopSale = (pExttype, pExtitem) => {
//     let output = pExttype;
//     output.forEach(r => {
//         r.options.forEach(i => {
//             let find = pExtitem.find(ei => ei.itemname == i.ItemName);
//             if (find) i.KPtype = "-" + i.KPtype;
//         })
//     });

//     // console.log("pExtitem", pExtitem);
//     // console.log("exttype", output);
//     return output
// }