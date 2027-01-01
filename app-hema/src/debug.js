load('config.js');
// Debug đăng nhập: chỉ in trạng thái cấu hình + số tập server trả,
// không in cookie/token.
function execute() {
    Log.log("Cookie đã cấu hình: " + (authCookie() ? "có" : "không (guest)"));
    Log.log("Token/tmpid đã cấu hình: " + (authToken() ? "có" : "không"));
    Log.log("Web kuaikaw.cn không có trang login; tài khoản/VIP ở trong app Hà Mã.");
    let r = fetch(BASE + "/browse/1129/1", { headers: headers() });
    Log.log("Browse HTTP: " + r.status);
    let pp = r.ok ? nextData(r.text()) : null;
    let first = pp && pp.bookList && pp.bookList.length ? pp.bookList[0] : null;
    if (!first) { Log.log("Không lấy được phim mẫu để kiểm tra tập VIP."); return Response.success("done"); }
    let dp = dramaData(BASE + "/drama/" + first.bookId);
    let free = 0, vipStream = 0, vipLocked = 0;
    ((dp && dp.chapterList) || []).forEach(function (c) {
        if (String(c.isCharge) === "0") free++;
        else if (c.chapterVideoVo && c.chapterVideoVo.mp4) vipStream++;
        else vipLocked++;
    });
    Log.log("Phim mẫu: " + free + " tập free, " + vipStream + " tập VIP có stream, " + vipLocked + " tập VIP khoá.");
    if (hasAuth() && vipStream === 0 && vipLocked > 0)
        Log.log("Đã cấu hình auth nhưng server chưa trả stream VIP (cookie/token hết hạn, chưa đủ VIP, hoặc SSR web không nhận phiên app).");
    return Response.success("done");
}
