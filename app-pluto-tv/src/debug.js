load('config.js');
// Debug đăng nhập: chỉ in trạng thái cấu hình + phiên boot,
// không in email/mật khẩu/cookie/token.
function execute() {
    Log.log("Pluto TV free toàn bộ, không có VIP; tài khoản chỉ để đồng bộ yêu thích/lịch sử.");
    Log.log("Email/mật khẩu đã cấu hình: " + ((authEmail() && authPassword()) ? "có" : "không"));
    Log.log("Cookie đã cấu hình: " + (authCookie() ? "có" : "không"));
    let b = boot();
    if (!b) { Log.log("Boot Pluto thất bại (kiểm tra mạng/khu vực)."); return Response.success("done"); }
    Log.log("Phiên boot: OK, vùng " + (b.region || "?") + ", dùng auth khi boot: " + (b.auth ? "có" : "không (guest)"));
    Log.log("Server báo đã đăng nhập trong phiên: " + (b.loggedIn ? "có" : "không/không rõ (chưa verify live với tài khoản thật)"));
    return Response.success("done");
}
