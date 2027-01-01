load('config.js');
function execute(query, page) {
    if (!query || query.charAt(0) === "/" || query.indexOf("http") === 0) {
        let response = fetchDoc(query ? normalizeUrl(query) : BASE_URL + "/");
        if (!response) return Response.error("HTTP error");
        let doc = response.html(), items = [], seen = {};
        doc.select("a").forEach(function (a) { let href = a.attr("href"); if (!href || !/\/book\/\d+\/$/.test(href)) return; let link = normalizeUrl(href); if (seen[link]) return; let name = cleanText(a.attr("title") || a.text()); if (!name || name.length > 80 || name.indexOf("关于") === 0) return; seen[link] = 1; items.push({ name: name, link: link, host: BASE_URL }); });
        return Response.success(items, "");
    }
    let response = fetch(BASE_URL + "/search.html", { method: "POST", headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/x-www-form-urlencoded", "Referer": BASE_URL + "/" }, body: "s=" + encodeURIComponent(query) });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html(), items = [], seen = {};
    doc.select("a").forEach(function (a) { let href = a.attr("href"); if (!href || !/\/book\/\d+\/$/.test(href)) return; let link = normalizeUrl(href); if (seen[link]) return; let name = cleanText(a.attr("title") || a.text()); if (!name || name.length > 80 || name.indexOf("关于") === 0) return; seen[link] = 1; items.push({ name: name, link: link, host: BASE_URL }); });
    return Response.success(items, "");
}
