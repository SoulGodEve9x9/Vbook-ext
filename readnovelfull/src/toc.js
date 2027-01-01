load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let r1 = fetch(url); if (!r1.ok) return Response.error("HTTP " + r1.status);
    let m = r1.text().match(/data-novel-id="(\d+)"/);
    if (!m) return Response.error("novel id not found");
    let response = fetch(BASE_URL + "/ajax/chapter-archive?novelId=" + m[1]);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let scope = doc;
    
    let chapters = []; let seen = {};
    scope.select("a[href]").forEach(function (a) {
        let href = absUrl(a.attr("href")).split("#")[0];
        if (!new RegExp("readnovelfull\\.com/[^/]+/chapter-[^/]+\\.html$").test(href)) return;
        
        if (seen[href]) return; seen[href] = true;
        let name = cleanText(a.text()) || cleanText(a.attr("title"));
        let low = name.toLowerCase();
        if (low === "start reading" || low === "read now" || low === "continue reading") name = "Chapter 1";
        chapters.push({ name: name || href, url: href, description: "", lock: false, pay: false });
    });
    
    return Response.success(chapters);
}
