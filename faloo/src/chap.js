load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Fetch failed");
    let title = doc.select("h1").first().text().trim();
    let content = "";
    doc.select(".noveContent p").forEach(function (p) {
        let txt = p.text().trim();
        if (!txt) return;
        if (txt.indexOf("投诉") !== -1 && txt.indexOf("版权") !== -1) return;
        content += "<p>" + txt + "</p>";
    });
    if (!content || content.replace(/<[^>]+>/g, "").trim().length < 100) return Response.error("No content (may be VIP/login chapter)");
    return Response.success(content, title);
}
