load('config.js');
let CHAP_RE = /\/txt_[a-z]+\/[a-z]+\.html/;
let DETAIL_RE = /\/xiaoshuo\/[a-z]+\/$/;
function bookKey(url) {
    let m = url.match(/\/(?:xiaoshuo|txt)_?\/?([a-z]+)\//);
    return m ? m[1] : "";
}
function findTocUrl(doc) {
    let found = "";
    doc.select("a").forEach(function (a) {
        if (found) return;
        let t = cleanText(a.text()), href = a.attr("href");
        if (href && (t.indexOf("全部章节") !== -1 || t === "章节目录")) found = normalizeUrl(href);
    });
    return found;
}

function execute(url) {
    url = normalizeUrl(url);
    let response = fetchDoc(url);
    if (!response) return Response.success([url]);
    let tocUrl = findTocUrl(response.html());
    if (!tocUrl) return Response.success([url]);
    let r2 = fetchDoc(tocUrl);
    if (!r2) return Response.success([tocUrl]);
    let pages = [], seen = {};
    r2.html().select("select option").forEach(function (o) {
        let v = o.attr("value");
        if (v && v.indexOf("/") !== -1) { let u = normalizeUrl(v); if (!seen[u]) { seen[u] = 1; pages.push(u); } }
    });
    // option values may be relative page numbers on some templates; keep only URL-like
    pages = pages.filter(function (u) { return u !== BASE_URL && u.length > BASE_URL.length + 2; });
    return Response.success(pages.length ? pages : [tocUrl]);
}
