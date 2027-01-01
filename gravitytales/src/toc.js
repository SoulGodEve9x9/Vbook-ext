load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let bm = url.match(/\/story\/([^/]+)\//); let needle = bm ? "/story/" + bm[1] + "/chapter-" : "";
    let tocUrl = url.replace(/\/+$/, "") + ""; let response = fetch(tocUrl); if (!response.ok) return Response.error("HTTP " + response.status); let doc = response.html();
    let scope = doc;
    let s2 = doc.select(".chapter-group"); if (s2.size() > 0) scope = s2.first();
    let chapters = []; let seen = {};
    scope.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href")).split("#")[0];
        if (!new RegExp("gravitytales\\.com/story/[^/]+/chapter-[^/]+/$").test(href)) return;
        if (needle && href.indexOf(needle) === -1) return;
        
        if (seen[href]) return; seen[href] = true;
        let name = cleanText(a.text()) || cleanText(a.attr("title"));
        let low = name.toLowerCase();
        if (low === "start reading" || low === "read now" || low === "continue reading") name = "Chapter 1";
        chapters.push({ name: name || href, url: href, description: "", lock: false, pay: false });
    });
    
    return Response.success(chapters);
}
