load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let title = ""; let content = ""; let cur = url; let seen = {};
    for (let i = 0; i < 6; i++) {
        if (seen[cur]) break;
        seen[cur] = true;
        let doc = fetchDoc(cur);
        if (!doc) break;
        if (!title) title = doc.select("h1").first().text().trim();
        doc.select("script, style").forEach(function (el) { el.remove(); });
        let el = doc.select(CHAP_SEL).first();
        if (el) content += el.html().replace(/\u7b2c\(\d+\/\d+\)\u9875/g, "");
        let next = "";
        doc.select("a[href]").forEach(function (a) {
            let href = absUrl(a.attr("href"), cur);
            let t = a.text().trim();
            // Chapter pages are split as <id>.html, <id>_2.html, <id>_3.html and
            // the "next chapter" link points at the next page while paging.
            let curBase = pathOf(cur).replace(/_\d+\.html$/, ".html");
            let hrefBase = pathOf(href).replace(/_\d+\.html$/, ".html");
            if ((t === "\u4e0b\u4e00\u9875" || t === "\u4e0b\u4e00\u9801") && !seen[href]) next = href;
            else if (hrefBase === curBase && /_\d+\.html$/.test(pathOf(href)) && !seen[href]) next = href;
            else if (/[_~-]\d+(\.html|\/)$/.test(pathOf(href)) && /^\d+$/.test(t) && !seen[href] && !next) next = href;
        });
        if (!next) break;
        cur = next;
    }
    if (!content) return Response.error("No content");
    return Response.success(content, title);
}
