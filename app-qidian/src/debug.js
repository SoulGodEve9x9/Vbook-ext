load('config.js');
// Debug đăng nhập: chỉ in trạng thái + tên cookie, không in giá trị cookie.
function execute() {
    let st = authState();
    Log.log("Nguồn phiên: " + (st.source === "config" ? "Cookie dán trong cấu hình"
        : st.source === "webview" ? "phiên đăng nhập WebView vBook (trang hỗ trợ)"
        : "không có (guest — chỉ nội dung free)"));
    Log.log("Cookie có mặt (chỉ tên): " + (st.names.length ? st.names.join(", ") : "(không có)"));
    Log.log("Có cookie đăng nhập chính: " + (hasAuth() ? "có" : "chưa"));
    Log.log("Đăng nhập: mở trang hỗ trợ https://m.qidian.com/ trong trình duyệt vBook, bấm đăng nhập (quét QR bằng app Khởi Điểm/QQ阅读 hoặc SMS), hoặc dán Cookie m.qidian.com (cần ywkey + ywguid + _csrfToken) vào cấu hình.");
    let headers = { "User-Agent": UA };
    let c = authCookie();
    if (c) headers["Cookie"] = c;
    let r = fetch(BASE_URL + "/", { headers: headers });
    Log.log("Trang chủ HTTP: " + r.status);
    Log.log(hasAuth()
        ? "Đã có ywkey: phiên có vẻ đã đăng nhập. Khởi Điểm không có API kiểm tra công khai, hãy mở một chương VIP đã mua để xác nhận; nếu vẫn khoá thì cookie đã hết hạn hoặc chưa mua chương."
        : "Chưa có ywkey: đang là guest, chỉ đọc chương free.");
    return Response.success("done");
}
