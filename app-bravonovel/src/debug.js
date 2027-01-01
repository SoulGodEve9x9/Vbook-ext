load('config.js');
// Debug đăng nhập BravoNovel: chỉ in trạng thái, không in cookie.
function execute() {
    Log.log("Cookie đã cấu hình: " + (hasAuth() ? "có" : "không (guest, chỉ chương free)"));
    Log.log("Đăng nhập: mở trang hỗ trợ https://www.bravonovel.com/ , bấm SIGN IN (Google/Facebook/Line) rồi dán Cookie phiên vào cấu hình.");
    var r = authFetch(BASE + "/");
    var html = r.ok ? r.text() : "";
    Log.log("Trang chủ HTTP: " + r.status);
    if (hasAuth()) Log.log(html.indexOf("headerSignIn") === -1
        ? "Không còn modal SIGN IN: cookie có vẻ còn hiệu lực."
        : "Vẫn thấy modal SIGN IN: cookie có thể đã hết hạn hoặc chưa đúng phiên — hãy đăng nhập lại và dán Cookie mới.");
    return Response.success("done");
}
