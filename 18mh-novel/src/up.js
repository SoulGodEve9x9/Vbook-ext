
load('config.js');
let DETAIL_RE = /\/novel\/detail\/\d+/;
function parseList(doc) {
    let covers = {}, items = [], seen = {};
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href) return;
        let img = a.select("img");
        if (img.size() > 0) { let c = img.attr("data-src") || img.attr("src"); if (c && c.indexOf("nocover") === -1 && c.indexOf("nophoto") === -1 && c.indexOf("loading.") === -1) covers[normalizeUrl(href)] = absUrl(c.replace(/\.bnc($|\?)/, ".jpg$1")); }
    });
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href || !DETAIL_RE.test(href)) return;
        let link = normalizeUrl(href); if (seen[link]) return;
        let name = cleanText(a.attr("title") || a.text());
        if (!name || name.length > 100 || name === "连载中" || name === "已完结" || name === "完结") return;
        seen[link] = 1;
        items.push({ name: name, link: link, cover: covers[link] || "", host: BASE_URL });
    });
    return items;
}
function execute(input, page) {
    let url = input ? normalizeUrl(input) : BASE_URL + "/";
    if (page && page > 1 && url.indexOf("page") === -1 && /\/$/.test(url)) url = url + "page/" + page + "/";
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let items = parseList(response.html());
    if (!items.length) return Response.error("No items");
    return Response.success(items, String((page || 1) + 1));
}
