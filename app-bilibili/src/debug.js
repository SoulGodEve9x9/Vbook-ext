load('config.js');
// Debug đăng nhập: chỉ in trạng thái + tên cookie, không in giá trị cookie.
function execute() {
    let st = authState();
    Log.log("Nguồn phiên: " + (st.source === "config" ? "Cookie dán trong cấu hình"
        : st.source === "webview" ? "phiên đăng nhập WebView vBook (trang hỗ trợ)"
        : "không có (guest — chỉ nội dung free)"));
    Log.log("Cookie có mặt (chỉ tên): " + (st.names.length ? st.names.join(", ") : "(không có)"));
    Log.log("Có cookie đăng nhập chính: " + (hasAuth() ? "có" : "chưa"));
    Log.log("Đăng nhập: mở trang hỗ trợ https://passport.bilibili.com/login trong trình duyệt vBook (quét QR/SMS), hoặc dán Cookie .bilibili.com (SESSDATA, bili_jct, DedeUserID) vào cấu hình.");
    let state = loginState();
    if (!hasAuth()) Log.log("Kết quả: chưa có SESSDATA — đang là guest, chỉ xem nội dung free.");
    else if (!state) Log.log("Kết quả: không kiểm tra được qua nav API (mạng/server).");
    else if (!state.isLogin) Log.log("Kết quả: SESSDATA đã hết hạn hoặc không đúng (nav báo isLogin=false) — đăng nhập lại hoặc dán Cookie mới.");
    else Log.log("Kết quả: đã đăng nhập" + (state.uname ? " (" + state.uname + ")" : "") +
        ", Đại hội viên: " + (state.vip ? "có" : "không — tập hội viên vẫn khoá, cần mua VIP trên Bilibili") + ".");
    return Response.success("done");
}
