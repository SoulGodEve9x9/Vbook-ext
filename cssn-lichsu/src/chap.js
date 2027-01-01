load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let title = cleanName(doc.select("h1").first().text());
    if (!title || /^(导览|阅读全文|全文)$/.test(title)) title = cleanName(doc.title());
    title = title.replace(/[_\-]\s*[^_\-]{2,30}$/, function (m) { return title.length - m.length > 6 ? "" : m; });
    let content = pickContent(doc);
    if (!content || content.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").length < 50) {
        return Response.error("Không lấy được nội dung bài");
    }
    return Response.success(content, title);
}
