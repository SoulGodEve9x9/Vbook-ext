load('config.js');
// Debug đăng nhập: chỉ in trạng thái + tên cookie, không in giá trị cookie.
function execute() {
    let st = authState();
    Log.log("Nguồn phiên: " + (st.source === "config" ? "Cookie dán trong cấu hình"
        : st.source === "webview" ? "phiên đăng nhập WebView vBook (trang hỗ trợ)"
        : "không có (guest — chỉ nội dung free)"));
    Log.log("Cookie có mặt (chỉ tên): " + (st.names.length ? st.names.join(", ") : "(không có)"));
    Log.log("Có cookie đăng nhập chính: " + (hasAuth() ? "có" : "chưa"));
    let raw = "";
    try { raw = String(COOKIE || "").trim(); } catch (error) {}
    if (/^\d+_[0-9a-f]+$/i.test(raw))
        Log.log("Lưu ý: giá trị trong cấu hình giống token app Tấn Giang (dạng số_hex), không phải Cookie web — extension dùng Cookie web, hãy đăng nhập ở trang hỗ trợ hoặc dán Cookie phiên jjwxc.net.");
    Log.log("Đăng nhập: mở trang hỗ trợ https://m.jjwxc.net/my/login trong trình duyệt vBook (email/bút danh/SĐT, QQ hoặc Weibo), hoặc dán Cookie phiên vào cấu hình.");
    let headers = { "User-Agent": UA };
    let c = authCookie();
    if (c) headers["Cookie"] = c;
    let r = fetch(BASE_URL + "/my/", { headers: headers });
    Log.log("Kiểm tra /my/ HTTP: " + r.status);
    let finalUrl = String(r.url || "");
    if (finalUrl.indexOf("/my/login") !== -1)
        Log.log("Kết quả: chưa đăng nhập hoặc phiên đã hết hạn (server chuyển về trang đăng nhập).");
    else if (r.ok)
        Log.log("Kết quả: đã đăng nhập (server không chuyển về trang đăng nhập). Chương VIP chỉ đọc được nếu tài khoản đã mua.");
    else
        Log.log("Kết quả: không kiểm tra được (mạng/server), hãy thử mở một chương VIP đã mua.");
    return Response.success("done");
}
