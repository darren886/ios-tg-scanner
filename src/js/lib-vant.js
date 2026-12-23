import { showDialog } from 'vant';
import { showConfirmDialog } from 'vant';
import { showLoadingToast, closeToast } from 'vant';

const msg = (text = "", title = "") => {
    return showDialog({
        title: title,
        message: text,
        confirmButtonText: "確認",
        className: {
            fontSize: "3rem"
        },
        "z-index": 3000
    })
}

const confirm = (text = "", title = "", confirmButtonText = "確認", cancelButtonText = "取消") => {
    return showConfirmDialog({
        title: title,
        message: text,
        confirmButtonText: confirmButtonText,
        cancelButtonText: cancelButtonText,
        className: "red",
        "z-index": 3000
    });
}

const loading = (text = "loading..", timer = 0) => {
    showLoadingToast({
        message: text,
        forbidClick: true,
        overlay: true,
        duration: timer,
        "z-index": 3000
    });
}

const clearLoading = () => {
    closeToast();
}

export default { msg, confirm, loading, clearLoading, }