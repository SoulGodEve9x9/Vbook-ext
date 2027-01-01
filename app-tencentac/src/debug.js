load('config.js');
// Debug đăng nhập: chỉ in trạng thái + tên cookie, không in giá trị cookie.
function execute() {
    let st = authState();
    Log.log("Nguồn phiên: " + (st.source === "config" ? "Cookie dán trong cấu hình"
        : st.source === "webview" ? "phiên đăng nhập WebView vBook (trang hỗ trợ)"
        : "không có (guest — chỉ nội dung free)"));
    Log.log("Cookie có mặt (chỉ tên): " + (st.names.length ? st.names.join(", ") : "(không có)"));
    Log.log("Có cookie đăng nhập chính: " + (hasAuth() ? "có" : "chưa"));
    Log.log("Đăng nhập: mở trang hỗ trợ https://ac.qq.com/login.shtml trong trình duyệt vBook (QQ/WeChat), hoặc dán Cookie .qq.com (uin, skey, p_skey) vào cấu hình.");
    let r = authFetch(BASE_URL + "/");
    Log.log("Trang chủ HTTP: " + r.status);
    Log.log(hasAuth()
        ? "Đã có cookie đăng nhập chính. Tencent Dongman không có API kiểm tra công khai; hãy mở một chương trả phí đã mua để xác nhận (server quyết định qua canRead). Nếu vẫn khoá thì cookie hết hạn hoặc chưa mua/VIP."
        : "Chưa có cookie đăng nhập chính: đang là guest, chỉ đọc chương free.");
    return Response.success("done");
}
