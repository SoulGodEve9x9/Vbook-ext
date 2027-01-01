
load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let bid = (url.match(/\/novel\/detail\/(\d+)/) || [])[1] || "";
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let chapters = [], seen = {};
    response.html().select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href) return;
        let m = href.match(/\/novel_chapter\/(\d+)\/(\d+)\.html/);
        if (!m || (bid && m[1] !== bid)) return;
        let u = normalizeUrl(href); if (seen[u]) return;
        seen[u] = 1;
        chapters.push({ name: (cleanText(a.text()) && cleanText(a.text()) !== "开始阅读" && cleanText(a.text()) !== "立即阅读") ? cleanText(a.text()) : ("Chương " + m[2]), url: u, host: BASE_URL, lock: false, pay: false, n: parseInt(m[2]) });
    });
    chapters.sort(function (a, b) { return a.n - b.n; });
    chapters.forEach(function (c) { delete c.n; });
    if (!chapters.length) return Response.error("No chapters");
    return Response.success(chapters);
}
