load('config.js');
// Debug đăng nhập Galatea: chỉ in trạng thái, không in cookie.
// Thử reader chương free mẫu: guest bị chuyển về /en/p/login.
function execute() {
    Log.log("Cookie đã cấu hình: " + (hasAuth() ? "có" : "không (guest, chỉ chương free đầu)"));
    Log.log("Đăng nhập: mở trang hỗ trợ https://galatea.com/en/p/login rồi dán Cookie phiên galatea.com vào cấu hình.");
    var r = authFetch(BASE + "/en/countdown/kidnapped-by-my-mate-251/chapter/1");
    Log.log("Reader chương free mẫu HTTP: " + r.status);
    Log.log((r.url || "").indexOf("/p/login") === -1
        ? "Không bị chuyển về trang login: phiên có vẻ còn hiệu lực."
        : "Bị chuyển về /en/p/login: chưa đăng nhập hoặc cookie hết hạn.");
    return Response.success("done");
}
