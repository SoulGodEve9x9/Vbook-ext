load('config.js');
function execute() {
    let lines = [];
    lines.push("Email trong cấu hình: " + (cfgText("EMAIL") ? "đã điền" : "chưa điền"));
    lines.push("Mật khẩu trong cấu hình: " + (cfgText("PASSWORD") ? "đã điền" : "chưa điền"));
    lines.push("Cookie phiên dán tay: " + (cfgText("COOKIE") ? "đã điền" : "chưa điền"));
    lines.push("accessToken dán tay: " + (cfgText("TOKEN") ? "đã điền" : "chưa điền"));
    lines.push("Token/cookie đã lưu từ lần login trước: " + ((storedVal("lezhin_access_token") || storedVal("lezhin_cookie")) ? "có" : "không"));
    if (!hasAuth()) {
        lines.push("Trạng thái: guest (chỉ tập free/freed). Điền email/mật khẩu, Cookie hoặc accessToken để đọc tập đã mua.");
        lines.forEach(function (l) { Log.log(l); });
        return Response.success(lines.join("\n"));
    }
    let token = authToken(false);
    if (token && tokenAlive(token)) {
        let exp = jwtExp(token);
        lines.push("Đăng nhập Lezhin: OK (có accessToken còn hạn" + (exp ? ", hết hạn " + new Date(exp).toISOString() : "") + ")");
    } else if (token) {
        lines.push("Đăng nhập Lezhin: có accessToken nhưng không xác nhận được hạn — thử mở một tập đã mua, hoặc đăng nhập lại ở trang support_url rồi dán Cookie/accessToken mới.");
    } else {
        lines.push("Đăng nhập Lezhin: CHƯA OK — không lấy được accessToken. Kiểm tra email/mật khẩu hoặc dán Cookie/accessToken mới từ trang đăng nhập web.");
    }
    lines.forEach(function (l) { Log.log(l); });
    return Response.success(lines.join("\n"));
}
