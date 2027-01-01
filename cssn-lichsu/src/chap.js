load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let title = cleanName(doc.select("h1").first().text()) || cleanName(doc.title());
    let content = pickContent(doc);
    if (!content || content.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").length < 50) {
        return Response.error("Không lấy được nội dung bài");
    }
    return Response.success(content, title);
}
