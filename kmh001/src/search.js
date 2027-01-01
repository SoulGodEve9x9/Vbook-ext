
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
    let items = [], seen = {}; let payload = payloadCovers(doc);
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href || !DETAIL_RE.test(href)) return;
        let link = normalizeUrl(href); if (seen[link]) return;
        let name = cleanText(a.attr("title") || a.text());
        if (!name || name.length > 100) return;
        seen[link] = 1;
        items.push({ name: name, link: link, cover: payload[link.split("/").pop()] || "", host: BASE_URL });
    });
    return items;
}
function execute(query, page) {
    let url;
    if (!query || query.charAt(0) === "/" || query.indexOf("http") === 0) url = query ? normalizeUrl(query) : BASE_URL + "/";
    else if ("path" === "wp") url = BASE_URL + "/?s=" + encodeURIComponent(query);
    else if ("path" === "path") url = BASE_URL + "/search?keyword=" + encodeURIComponent(query);
    else url = BASE_URL + "/";
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    return Response.success(parseList(response.html()), "");
}
