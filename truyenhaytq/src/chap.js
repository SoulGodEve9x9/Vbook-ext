load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let title = doc.select("h1").first().text() || doc.select("h2").first().text();
    let content = pickContent(doc);
    if (!content || content.length < 50) return Response.error("Không lấy được nội dung chương");
    return Response.success(content, title);
}
