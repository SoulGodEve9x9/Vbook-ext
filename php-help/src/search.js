load('config.js');
let DETAIL_RE = /\/\d+\/[a-z]+\/$/;
function execute(query, page) {
    if (!query || query.charAt(0) === "/" || query.indexOf("http") === 0) {
        let up = null;
        let response = fetchDoc(query ? normalizeUrl(query) : BASE_URL + "/");
        if (!response) return Response.error("HTTP error");
        let doc = response.html(), items = [], seen = {}, covers = {};
        doc.select("a").forEach(function (a) { let img = a.select("img"); if (img.size() > 0 && a.attr("href")) covers[normalizeUrl(a.attr("href"))] = absUrl(img.attr("data-src") || img.attr("src")); });
        doc.select("a").forEach(function (a) { let href = a.attr("href"); if (!href || !DETAIL_RE.test(href)) return; let link = normalizeUrl(href); if (seen[link]) return; let name = cleanText(a.attr("title") || a.text()); if (!name || name.length > 120) return; seen[link] = 1; items.push({ name: name, link: link, cover: covers[link] || "", host: BASE_URL }); });
        return Response.success(enrichCovers(items), "");
    }
    let response = fetch(BASE_URL + "/search", { method: "POST", headers: { "User-Agent": UserAgent.chrome(), "Content-Type": "application/x-www-form-urlencoded", "Referer": BASE_URL + "/" }, body: "searchkey=" + encodeURIComponent(query) + "&searchtype=all" });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html(), items = [], seen = {}, covers = {};
    doc.select("a").forEach(function (a) { let img = a.select("img"); if (img.size() > 0 && a.attr("href")) { let c = img.attr("data-src") || img.attr("src"); if (c && c.indexOf("nocover") === -1) covers[normalizeUrl(a.attr("href"))] = absUrl(c); } });
    doc.select("a").forEach(function (a) { let href = a.attr("href"); if (!href || !DETAIL_RE.test(href)) return; let link = normalizeUrl(href); if (seen[link]) return; let name = cleanText(a.attr("title") || a.text()); if (!name || name.length > 120) return; seen[link] = 1; items.push({ name: name, link: link, cover: covers[link] || "", host: BASE_URL }); });
    return Response.success(enrichCovers(items), "");
}
