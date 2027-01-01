
load('config.js');
let DETAIL_RE = /act=threadview&tid=\d+/;
function parseList(doc) {
    let items = [], seen = {};
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href || !DETAIL_RE.test(href)) return;
        let link = normalizeUrl(href.indexOf("index.php") === 0 ? "/bbs4/" + href : href); if (seen[link]) return;
        let name = cleanText(a.attr("title") || a.text());
        if (!name || name.length > 100) return;
        seen[link] = 1;
        items.push({ name: name, link: link, cover: BASE_URL + "/assets/logo.png", host: BASE_URL });
    });
    return items;
}
function execute(query, page) {
    let url;
    if (!query || query.charAt(0) === "/" || query.indexOf("http") === 0) url = query ? normalizeUrl(query) : BASE_URL + "/";
    else if ("none" === "wp") url = BASE_URL + "/?s=" + encodeURIComponent(query);
    else if ("none" === "path") url = BASE_URL + "/search?keyword=" + encodeURIComponent(query);
    else url = BASE_URL + "/";
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    return Response.success(parseList(response.html()), "");
}
