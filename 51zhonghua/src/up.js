load('config.js');
let DETAIL_RE = /\/txt_[a-z]+\/$/;
function parseList(doc) {
    let covers = {}, items = [], seen = {};
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href) return;
        let img = a.select("img");
        if (img.size() > 0) { let c = img.attr("data-src") || img.attr("src"); if (c && c.indexOf("nocover") === -1) covers[normalizeUrl(href)] = absUrl(c); }
    });
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href || !DETAIL_RE.test(href)) return;
        let link = normalizeUrl(href); if (seen[link]) return;
        let name = cleanText(a.attr("title") || a.text());
        if (!name || name.length > 120) return;
        seen[link] = 1;
        items.push({ name: name, link: link, cover: covers[link] || "", host: BASE_URL });
    });
    let covered = items.filter(function (it) { return it.cover; });
    return covered.length >= 5 ? covered : items;
}
function execute(input, page) {
    let url = input ? normalizeUrl(input) : BASE_URL + "/";
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    let items = parseList(response.html());
    if (!items.length) return Response.error("No items");
    return Response.success(items, "");
}
