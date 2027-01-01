load('config.js');
function execute(url) {
    let m = String(url || "").match(/\/episode\/(\d+)\/(\d+)/);
    if (!m) return Response.error("URL tập không hợp lệ");
    let pp = dramaData(url);
    if (!pp || !pp.chapterList) return Response.error("Không tải được tập phim");
    let found = null;
    pp.chapterList.forEach(function (c) { if (String(c.chapterId) === m[2]) found = c; });
    if (!found) return Response.error("Không tìm thấy tập này");
    if (!found.chapterVideoVo || !found.chapterVideoVo.mp4) {
        return Response.error(hasAuth()
            ? "Tập VIP còn khoá: server chưa trả stream cho cookie/token đã cấu hình (có thể hết hạn, chưa đủ VIP, hoặc web SSR không nhận phiên app)"
            : "Tập này khoá VIP/trả phí: dán cookie/token tài khoản VIP của bạn trong cấu hình extension");
    }
    return Response.success([{ title: "Hà Mã 720p", data: found.chapterVideoVo.mp4 }]);
}
