
load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let doc = response.html();
    let el = doc.select(".forum-content, .comment-text, #content").first();
    if (!el) return Response.error("No content");
    el.select("script, ins, iframe, style, .sharedaddy, .jp-relatedposts").remove();
    let html = el.html();
    if (!html || html.replace(/<[^>]+>/g, "").trim().length < 50) return Response.error("Empty chapter");
    return Response.success(html);
}
