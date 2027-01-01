load('config.js');
function execute(url) {
    let pp = dramaData(url);
    if (!pp || !pp.chapterList) return Response.error("Không tải được danh sách tập");
    let bookId = pp.bookInfoVo ? pp.bookInfoVo.bookId : "";
    let chapters = [];
    pp.chapterList.forEach(function (c) {
        let free = String(c.isCharge) === "0";
        let hasStream = !!(c.chapterVideoVo && c.chapterVideoVo.mp4);
        if (!hasAuth()) {
            if (!free || !hasStream) return; // guest: chỉ tập free như cũ
            chapters.push({ name: "Tập " + c.chapterIndex + " (free)",
                url: BASE + "/episode/" + bookId + "/" + c.chapterId, host: BASE });
        } else {
            // Đã cấu hình cookie/token chính chủ: hiện cả tập VIP, tập
            // server chưa trả stream ghi rõ khoá (chap sẽ báo lỗi rõ).
            let label = free ? " (free)" : (hasStream ? " (VIP)" : " (khoá VIP)");
            chapters.push({ name: "Tập " + c.chapterIndex + label,
                url: BASE + "/episode/" + bookId + "/" + c.chapterId, host: BASE });
        }
    });
    if (chapters.length === 0) return Response.error(hasAuth()
        ? "Không có tập nào (kiểm tra cookie/token VIP trong cấu hình)"
        : "Phim này không có tập free cho guest");
    return Response.success(chapters);
}
