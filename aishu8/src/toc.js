load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let bm = url.match(/\/(\d+)\/(\d+)\/?$/); let needle = bm ? "/" + bm[1] + "/" + bm[2] + "/" : "";
    let tocUrl = url.replace(/\/+$/, "") + "/"; let response = fetch(tocUrl); if (!response.ok) return Response.error("HTTP " + response.status); let doc = response.html();
    let scope = doc;
    
    let chapters = []; let seen = {};
    scope.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href")).split("#")[0];
        if (!new RegExp("aishu8\\.com/\\d+/\\d+/\\d+\\.html$").test(href)) return;
        if (needle && href.indexOf(needle) === -1) return;
        
        if (seen[href]) return; seen[href] = true;
        let name = cleanText(a.text()) || cleanText(a.attr("title"));
        let low = name.toLowerCase();
        if (low === "start reading" || low === "read now" || low === "continue reading") name = "Chapter 1";
        chapters.push({ name: name || href, url: href, description: "", lock: false, pay: false });
    });
    // Detail page lists chapters ascending (plus a latest-chapter link first,
    // deduped); sort by chapter id so TOC starts at chapter 1.
    chapters.sort(function (a, b) {
        let na = parseInt((a.url.match(/(\d+)\.html$/) || [0, 0])[1]) || 0;
        let nb = parseInt((b.url.match(/(\d+)\.html$/) || [0, 0])[1]) || 0;
        return na - nb;
    });
    return Response.success(chapters);
}
