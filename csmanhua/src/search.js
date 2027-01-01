
load('config.js');
let DETAIL_RE = /\/cs-\d+\//;
function parseList(doc) {
    let items = [], seen = {};
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href || !DETAIL_RE.test(href)) return;
        let link = normalizeUrl(href); if (seen[link]) return;
        let name = cleanText(a.attr("title") || a.text());
        if (!name || name.length > 100) return;
        seen[link] = 1;
        let cover=""; let img=a.select("img").first(); if(img) cover=img.attr("data-src")||img.attr("src")||""; if(!cover){let dv=a.select("[data-src]").first(); if(dv) cover=dv.attr("data-src")||"";} items.push({ name: name, link: link, cover: cover?absUrl(cover):"", host: BASE_URL });
    });
    return items;
}
function execute(query, page) {
    let url;
    if (!query || query.charAt(0) === "/" || query.indexOf("http") === 0) url = query ? normalizeUrl(query) : BASE_URL + "/";
    else if ("none" === "wp") url = BASE_URL + "/?s=" + encodeURIComponent(query);
    else if ("none" === "path") url = BASE_URL + "/search?keyword=" + encodeURIComponent(query);
    else url = BASE_URL + "/cssearch/" + encodeURIComponent(query) + "-------/";
    let response = fetchDoc(url);
    if (!response) return Response.error("HTTP error");
    return Response.success(parseList(response.html()), "");
}
