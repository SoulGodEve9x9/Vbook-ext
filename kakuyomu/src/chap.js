load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    doc.select("script, style, iframe, noscript, .ads, .advertisement").forEach(function (el) { el.remove(); });
    let title = cleanText(doc.select("title").text()) || cleanText(doc.select("title").text());
    let content = doc.select(".widget-episode-inner").html();
    if (!content) return Response.error("Chapter content not found");
    return Response.success(content, title);
}
