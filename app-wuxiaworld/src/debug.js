load('config.js');
// Debug đăng nhập Wuxiaworld: chỉ in trạng thái, không in cookie/mật khẩu.
function execute() {
    Log.log("Cookie đã cấu hình: " + (authCookie() ? "có" : "không"));
    Log.log("Email/mật khẩu đã cấu hình: " + ((authEmail() && authPassword()) ? "có" : "không"));
    if (authEmail() && authPassword() && !authCookie()) {
        try { localStorage.removeItem("wuxia_logged_in"); } catch (e) {}
        _loginFailed = false;
        Log.log("Đăng nhập POST /account/login: " + (doLogin() ? "thành công (phiên lưu ở cookie jar)" : "thất bại — kiểm tra email/mật khẩu hoặc dùng Cookie"));
    } else if (authCookie()) {
        var r = authFetch(BASE + "/account/login");
        Log.log("GET /account/login HTTP: " + r.status + ", URL cuối: " + (r.url || ""));
        Log.log((r.url || "").indexOf("/account/login") === -1
            ? "Đã chuyển hướng khỏi trang login: cookie có vẻ còn hiệu lực."
            : "Vẫn ở trang login: cookie có thể đã hết hạn — hãy đăng nhập lại ở trang hỗ trợ và dán Cookie mới.");
    } else {
        Log.log("Đang là guest: chỉ đọc chương free, mục lục không hiện chương advance. Đăng nhập tại https://www.wuxiaworld.com/account/login");
    }
    return Response.success("done");
}
