load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Fetch failed");
    let res = doc.select("#bookPartResourceUrl").attr("value") || "";
    if (!res) return Response.error("No content resource (may be VIP/login chapter)");
    let response = fetch(absUrl(res, url));
    if (!response.ok) return Response.error("HTTP " + response.status);
    let data = response.json();
    if (!data || !data.data || !data.data.content) return Response.error("No content (may be VIP/login chapter)");
    let content = data.data.content;
    content = content.replace(/<p[^>]*>[^<]*塔读小说[^<]*<\/p>/g, "");
    if (content.replace(/<[^>]+>/g, "").trim().length < 100) return Response.error("No content (may be VIP/login chapter)");
    return Response.success(content, "");
}
