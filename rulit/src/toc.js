load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let bm = url.match(/-download-(\d+)\.html/);
    let response = fetch(url); if (!response.ok) return Response.error("HTTP " + response.status); let doc = response.html();
    let chapters = [];
    doc.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href"));
        if (bm && href.indexOf("-read-" + bm[1] + "-1.html") !== -1 && chapters.length === 0) chapters.push({ name: cleanText(a.text()) || "Read", url: href, description: "", lock: false, pay: false });
    });
    return Response.success(chapters);
}
