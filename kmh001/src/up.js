
load('config.js');
let DETAIL_RE = /\/comic\/[0-9a-f]{24}/;
function payloadCovers(doc) {
    let map = {};
    try {
        let html = doc.html().replace(/\\"/g, '"');
        let re = /\/comic\/([0-9a-f]{24})[\s\S]{0,600}?"src":"(https:\/\/img\.kmh\.pics\/[^"]+)"/g;
        let m;
        while ((m = re.exec(html)) !== null) { if (!map[m[1]]) map[m[1]] = m[2]; }
    } catch (e) {}
    return map;
}
function parseList(doc) {
    let covers = {}, items = [], seen = {}; let payload = payloadCovers(doc);
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href) return;
        let img = a.select("img");
        if (img.size() > 0) { let c = img.attr("data-src") || img.attr("src"); if (c && c.indexOf(".bnc") === -1 && c.indexOf("nocover") === -1 && c.indexOf("nophoto") === -1) covers[normalizeUrl(href)] = absUrl(c); }
    });
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href || !DETAIL_RE.test(href)) return;
        let link = normalizeUrl(href); if (seen[link]) return;
        let name = cleanText(a.attr("title") || a.text());
        if (!name || name.length > 100) return;
        seen[link] = 1;
        items.push({ name: name, link: link, cover: payload[link.split("/").pop()] || ((covers[link] && covers[link].indexOf("loading.") === -1) ? covers[link] : ""), host: BASE_URL });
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
