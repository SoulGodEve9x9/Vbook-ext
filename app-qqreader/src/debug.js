load('config.js');
// Debug đăng nhập: chỉ in trạng thái + tên cookie, không in giá trị cookie.
function execute() {
    let st = authState();
    Log.log("Nguồn phiên: " + (st.source === "config" ? "Cookie dán trong cấu hình"
        : st.source === "webview" ? "phiên đăng nhập WebView vBook (trang hỗ trợ)"
        : "không có (guest — chỉ nội dung free)"));
    Log.log("Cookie có mặt (chỉ tên): " + (st.names.length ? st.names.join(", ") : "(không có)"));
    Log.log("Có cookie đăng nhập chính: " + (hasAuth() ? "có" : "chưa"));
    Log.log("Đăng nhập: mở trang hỗ trợ https://book.qq.com/ trong trình duyệt vBook, bấm 登录 | 注册 (QQ/WeChat/tài khoản), hoặc dán Cookie book.qq.com (cần uid, ywguid, ywkey) vào cấu hình.");
    let headers = { "User-Agent": UA };
    let c = authCookie();
    if (c) headers["Cookie"] = c;
    let r = fetch(BASE_URL + "/book-shelf", { headers: headers });
    Log.log("Kiểm tra tủ sách HTTP: " + r.status);
    let html = r.ok ? r.text() : "";
    if (!hasAuth())
        Log.log("Kết quả: chưa có cookie đăng nhập chính — đang là guest, chỉ đọc chương free.");
    else if (html && html.indexOf("登录 | 注册") === -1 && html.indexOf("登录|注册") === -1)
        Log.log("Kết quả: có vẻ đã đăng nhập (trang tủ sách không còn nút đăng nhập). Chương hội viên chỉ đọc được nếu tài khoản có hội viên/đã mua.");
    else if (html)
        Log.log("Kết quả: phiên có thể đã hết hạn (trang tủ sách vẫn hiện nút đăng nhập) — đăng nhập lại hoặc dán Cookie mới.");
    else
        Log.log("Kết quả: không kiểm tra được (mạng/server chậm), hãy thử mở một chương hội viên.");
    return Response.success("done");
}
