load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let bm = url.match(/\/book\/([^/]+)$/); let needle = bm ? "/book/" + bm[1] + "/Chapter-" : "";
    let tocUrl = url.replace(/\/+$/, "") + ""; let response = fetch(tocUrl); if (!response.ok) return Response.error("HTTP " + response.status); let doc = response.html();
    let scope = doc;
    
    let chapters = []; let seen = {};
    scope.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href")).split("#")[0];
        if (!new RegExp("goodnovel\\.com/book/[^/]+/Chapter-\\d+_\\d+$").test(href)) return;
        if (needle && href.indexOf(needle) === -1) return;
        
        if (seen[href]) return; seen[href] = true;
        let name = cleanText(a.text()) || cleanText(a.attr("title"));
        let low = name.toLowerCase();
        if (low === "start reading" || low === "read now" || low === "continue reading") name = "Chapter 1";
        chapters.push({ name: name || href, url: href, description: "", lock: false, pay: false });
    });
    chapters.sort(function (x, y) { let mx = x.name.match(/(\d+)/); let my = y.name.match(/(\d+)/); return (mx ? parseInt(mx[1]) : 999999) - (my ? parseInt(my[1]) : 999999); });
    return Response.success(chapters);
}
