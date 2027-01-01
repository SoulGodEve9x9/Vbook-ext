load('config.js');
// Debug đăng nhập Dreame: chỉ in trạng thái, không in cookie/u/s/mật khẩu.
function execute() {
    Log.log("Cookie u/s đã cấu hình: " + (authCookie() ? "có" : "không"));
    Log.log("Email/mật khẩu đã cấu hình: " + ((authEmail() && authPassword()) ? "có" : "không"));
    Log.log("Phiên u/s đã lưu: " + (storedUS() ? "có" : "không"));
    if (authEmail() && authPassword() && !authCookie()) {
        var us = forceRelogin();
        Log.log("Đăng nhập email qua wap-api/Login/loginWithEmail: " + (us ? "thành công (đã lưu phiên)" : "thất bại — kiểm tra email/mật khẩu hoặc dùng Cookie u/s"));
    } else if (!hasAuth()) {
        Log.log("Đang là guest: chỉ đọc chương free. Đăng nhập tại https://www.dreame.com/login rồi điền email/mật khẩu hoặc dán Cookie u/s vào cấu hình.");
    } else {
        Log.log("Đã có thông tin đăng nhập; chương coin đã mua sẽ mở khi đọc (server kiểm tra quyền).");
    }
    return Response.success("done");
}
