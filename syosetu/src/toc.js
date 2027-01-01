load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let bm = url.match(/\/(n[0-9a-z]+)\//); let needle = bm ? "/" + bm[1] + "/" : "";
    let tocUrl = url.replace(/\/+$/, "") + ""; let response = fetch(tocUrl); if (!response.ok) return Response.error("HTTP " + response.status); let doc = response.html();
    let scope = doc;
    let s2 = doc.select(".p-eplist"); if (s2.size() > 0) scope = s2.first();
    let chapters = []; let seen = {};
    scope.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href")).split("#")[0];
        if (!new RegExp("ncode\\.syosetu\\.com/n[0-9a-z]+/\\d+/$").test(href)) return;
        if (needle && href.indexOf(needle) === -1) return;
        
        if (seen[href]) return; seen[href] = true;
        let name = cleanText(a.text()) || cleanText(a.attr("title"));
        let low = name.toLowerCase();
        if (low === "start reading" || low === "read now" || low === "continue reading") name = "Chapter 1";
        chapters.push({ name: name || href, url: href, description: "", lock: false, pay: false });
    });
    
    let seen2 = {}; for (let i = 0; i < chapters.length; i++) seen2[chapters[i].url] = true;
    for (let p = 2; p <= 11; p++) {
        let r2 = fetch(url.replace(/\/+$/, "") + "/?p=" + p);
        if (!r2.ok) break;
        let added = 0;
        r2.html().select("a[href]").forEach(function (a) {
            let href = absUrl(a.attr("href")).split("#")[0];
            if (!new RegExp("ncode\\.syosetu\\.com/n[0-9a-z]+/\\d+/$").test(href) || seen2[href]) return;
            if (needle && href.indexOf(needle) === -1) return;
            seen2[href] = true; added++;
            chapters.push({ name: cleanText(a.text()) || href, url: href, description: "", lock: false, pay: false });
        });
        if (added === 0) break;
    }
    return Response.success(chapters);
}
