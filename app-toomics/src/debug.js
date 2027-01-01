load('config.js');
function execute() {
    let lines = [];
    lines.push("Email trong cấu hình: " + (cfgText("EMAIL") ? "đã điền" : "chưa điền"));
    lines.push("Mật khẩu trong cấu hình: " + (cfgText("PASSWORD") ? "đã điền" : "chưa điền"));
    lines.push("Cookie phiên dán tay: " + (cfgText("COOKIE") ? "đã điền" : "chưa điền"));
    lines.push("Cookie đã lưu từ lần login trước: " + (storedCookie() ? "có" : "không"));
    if (!hasAuth()) {
        lines.push("Trạng thái: guest (chỉ tập free). Điền email/mật khẩu hoặc Cookie phiên để đọc tập VIP/coin đã mua.");
        lines.forEach(function (l) { Log.log(l); });
        return Response.success(lines.join("\n"));
    }
    if (cfgText("EMAIL") && cfgText("PASSWORD")) {
        AUTH_COOKIE_CACHE = null;
        let c = loginToomics();
        lines.push(c ? "Đăng nhập Toomics: OK (layer_login code 200)" : "Đăng nhập Toomics: CHƯA OK (layer_login không trả code 200) — kiểm tra email/mật khẩu.");
    } else {
        let r = fetch(BASE + "/en", { headers: headers() });
        let html = r.ok ? r.text() : "";
        let loggedIn = html.indexOf("modal-login-header") < 0 && html.length > 0;
        lines.push(loggedIn
            ? "Đăng nhập Toomics: có vẻ OK (trang chủ không còn nút Sign in guest)"
            : "Đăng nhập Toomics: chưa xác nhận được bằng cookie dán tay (trang vẫn hiện Sign in hoặc không tải được) — đăng nhập lại ở trang support_url rồi dán cookie mới.");
    }
    lines.forEach(function (l) { Log.log(l); });
    return Response.success(lines.join("\n"));
}
