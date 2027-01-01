load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    doc.select("script, style, iframe, noscript, .ads, .advertisement").forEach(function (el) { el.remove(); });
    let title = cleanText(doc.select("h1").text()) || cleanText(doc.select("title").text());
    // .p-novel__text appears for preface, body and afterword; .html() took the
    // short preface only. Join all blocks except preface/afterword.
    let parts = [];
    doc.select(".p-novel__text").forEach(function (el) {
        let cls = el.attr("class") || "";
        if (cls.indexOf("--preface") !== -1 || cls.indexOf("--afterword") !== -1) return;
        let h = el.html();
        if (h) parts.push(h);
    });
    let content = parts.join("\n");
    if (!content) return Response.error("Chapter content not found");
    return Response.success(content, title);
}
