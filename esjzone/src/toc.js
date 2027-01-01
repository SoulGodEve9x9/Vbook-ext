
load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let bid = (url.match(/\/detail\/(\d+)\.html/) || [])[1] || "";
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let chapters = [], seen = {};
    response.html().select("#chapterList a").forEach(function (a) {
        let href = a.attr("href"); if (!href || href.indexOf("/forum/" + bid + "/") === -1) return;
        let u = normalizeUrl(href); if (seen[u]) return;
        seen[u] = 1;
        chapters.push({ name: cleanText(a.attr("data-title") || a.text()), url: u, host: BASE_URL, lock: false, pay: false });
    });
    if (!chapters.length) return Response.error("No chapters");
    return Response.success(chapters);
}
