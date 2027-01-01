load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Không tải được chương QQ阅读 (mạng/server). Thử lại sau.");
    let paras = [];
    doc.select(".chapter-content p").forEach(function (p) {
        let t = cleanText(p.text());
        if (t) paras.push("<p>" + t + "</p>");
    });
    let text = paras.join("").replace(/<[^>]+>/g, "");
    // Guest chương hội viên/trả phí: preview ngắn + nút "登录订阅本章" /
    // "上QQ阅读APP看后续精彩内容" ngoài khối nội dung.
    let pageText = "";
    try { pageText = doc.text() || ""; } catch (error) {}
    if (pageText.indexOf("登录订阅") !== -1 ||
        pageText.indexOf("上QQ阅读APP看后续") !== -1 || text.length < 30)
        return Response.error(lockedError("Chương hội viên/trả phí QQ阅读"));
    return Response.success(paras.join(""), "");
}
