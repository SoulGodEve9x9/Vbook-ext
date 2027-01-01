load('config.js');
let CHAP_RE = /\/book\/\d+\/\d+\.html/;
function findTocUrl(doc) {
    let found = "";
    doc.select("a").forEach(function (a) { if (found) return; let t = cleanText(a.text()); if (t === "章节目录" && a.attr("href")) found = normalizeUrl(a.attr("href")); });
    return found;
}
function tocPages(doc, tocUrl) {
    let pages = [], seen = {};
    doc.select("a").forEach(function (a) {
        let href = a.attr("href"); if (!href) return;
        let u = normalizeUrl(href);
        if (/\/book\/\d+\/(ml\d+|\d+)\.html$/.test(u) && !seen[u]) { seen[u] = 1; pages.push(u); }
    });
    pages.sort(function (a, b) { let na = parseInt((a.match(/(?:ml)?(\d+)\.html$/) || [])[1] || "0"); let nb = parseInt((b.match(/(?:ml)?(\d+)\.html$/) || [])[1] || "0"); return na - nb; });
    if (!pages.length && tocUrl) pages = [tocUrl];
    return pages;
}

function execute(url) {
    url = normalizeUrl(url);
    let response = fetchDoc(url);
    if (!response) return Response.success([url]);
    let tocUrl = findTocUrl(response.html());
    if (!tocUrl) return Response.success([url]);
    let r2 = fetchDoc(tocUrl);
    if (!r2) return Response.success([tocUrl]);
    // TOC page links only expose prev/next; walk next links (cap 30 pages)
    let pages = [tocUrl], seen = {}; seen[tocUrl] = 1;
    let doc = r2.html(), guard = 0;
    while (guard < 30) {
        guard++;
        let next = "";
        doc.select("a").forEach(function (a) { if (cleanText(a.text()) === "下一页" && a.attr("href")) next = normalizeUrl(a.attr("href")); });
        if (!next || seen[next] || !/\/book\/\d+\/(ml\d+|\d+)\.html$/.test(next)) break;
        seen[next] = 1; pages.push(next);
        let r = fetchDoc(next); if (!r) break; doc = r.html();
    }
    return Response.success(pages);
}
