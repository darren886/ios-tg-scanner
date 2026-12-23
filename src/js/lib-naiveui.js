import { showDialog } from 'vant';
import { showConfirmDialog } from 'vant';
import { showLoadingToast, closeToast } from 'vant';

import { h } from "vue";
import { NInput, NSpin } from "naive-ui";
import MyButton from "../components/MyButton.vue"

const BaseButton = () => { //顯示一個抽
    return h(
        MyButton
    );
}

const nSpin = () => { //建立NSpin
    return h(
        NSpin, { "content-style": { "line-height": "3rem" } }, "loading.."
        // NSpin, { "content-style": { "line-height": "3rem" } }, {
        //     default: () =>
        //         h("div", null, "loading.."),
        // }
    );

};

const hDiv = (pText) => {
    return h(
        "div", { style: { "font-size": "1rem" } }, {
            default: () => pText
        }
    );

};

const nInput = (pRef) => { //建立NInput
    // return h(
    //     NInput, { "size": "large" }, 111
    // );
    // let txtValue = "大家好";
    return h(NInput, {
        "default-value": pRef.value,
        // value: "",
        size: "large",
        onUpdateValue(v) {
            pRef.value = v
        }
    })

    // render(row, index) {
    //     return h(NInput, {
    //       value: row.name,
    //       onUpdateValue(v) {
    //         data.value[index].name = v;
    //       }
    //     });
    //   }
};


const msg = (pText = "") => {
    return window.$message.success(
        pText, {
            // keepAliveOnHover: true,
            showIcon: false,
        }
    );
}

const confirm = (pText = "", pTitle = "") => {
    console.log("naive.confirm", pText, pTitle)
    return new Promise((resolve, reject) => {
        window.$dialog.create({
            title: pTitle,
            content: pText,
            // content: () => hDiv(pText),
            positiveText: "確認",
            negativeText: "取消",
            // style: {
            //     fontSize: "24px",
            //     color: "red",
            //     "background-color": "purple",
            //     FontSize: "xxx-large",
            // },
            positiveButtonProps: { style: "width:50%", size: "large" },
            negativeButtonProps: { style: "width:50%", size: "large" },
            showIcon: false,
            // loading: true,
            closable: false,
            closeOnEsc: false,
            maskClosable: false,
            // action: () => "Action",
            onPositiveClick: () => {
                // window.$message.success("Sure");
                resolve();
            },
            onNegativeClick: () => {
                // window.$message.error("Not Sure");
                reject();
            },
        });
    });
}


const input = (pText = "", pTitle = "") => {
    let ref = { value: pText }
    console.log("ref", ref)
    let txtInput = nInput(ref);
    return new Promise((resolve, reject) => {
        window.$dialog.create({
            title: pTitle,
            // content: pText,

            content: () => txtInput,
            positiveText: "確認",
            negativeText: "取消",
            // style: {
            //     fontSize: "24px",
            //     color: "red",
            //     "background-color": "purple",
            //     FontSize: "xxx-large",
            // },
            positiveButtonProps: { size: "large" },
            negativeButtonProps: { size: "large" },
            showIcon: false,
            // loading: true,
            closable: false,
            closeOnEsc: false,
            maskClosable: false,
            // action: () => "Action",
            onPositiveClick: () => {
                // window.$message.success("Sure");
                resolve(ref.value);
            },
            onNegativeClick: () => {
                // window.$message.error("Not Sure");
                reject();
            },
        });
    });
}

const loading = () => {
    return window.$dialog.create({
        title: "",
        content: () => nSpin(),
        showIcon: false,
        loading: true,
        closable: false,
        closeOnEsc: false,
        maskClosable: false,
        style: {
            width: "7rem",
            "text-align": "center",
            "vertical-align": "bottom",
        },
    });
}

export default { msg, confirm, loading, input, BaseButton }