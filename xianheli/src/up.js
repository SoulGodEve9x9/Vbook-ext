load('config.js');
function parseList(doc) {
    let covers = {}, items = [], seen = {};
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href) return;
        let img = a.select("img");
        if (img.size() > 0) { let c = img.attr("src"); if (c) covers[normalizeUrl(href)] = absUrl(c); }
    });
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href || !/\/book\/\d+\/$/.test(href)) return;
        let link = normalizeUrl(href); if (seen[link]) return;
        let name = cleanText(a.attr("title") || a.text());
        if (!name || name.length > 80 || name.indexOf("关于") === 0) return;
        seen[link] = 1;
        items.push({ name: name, link: link, cover: covers[link] || "", host: BASE_URL });
    });
    return items;
}
function execute(input, page) {
    let response = fetchDoc(input ? normalizeUrl(input) : BASE_URL + "/");
    if (!response) return Response.error("HTTP error");
    let items = parseList(response.html());
    if (!items.length) return Response.error("No items");
    return Response.success(items, "");
}
