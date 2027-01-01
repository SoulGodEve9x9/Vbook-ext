load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Không tải được chương Khởi Điểm (mạng/server). Thử lại sau.");
    let paras = [];
    doc.select(".content p").forEach(function (p) {
        let t = cleanText(p.text());
        if (t) paras.push("<p>" + t + "</p>");
    });
    let text = paras.join("").replace(/<[^>]+>/g, "");
    // Guest chương VIP: preview ~100 ký tự + nút "登录订阅本章: N点".
    let pageText = "";
    try { pageText = doc.text() || ""; } catch (error) {}
    if (pageText.indexOf("订阅本章") !== -1 || text.length < 20)
        return Response.error(lockedError("Chương VIP Khởi Điểm"));
    return Response.success(paras.join(""), "");
}
