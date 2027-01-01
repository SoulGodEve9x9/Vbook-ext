load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let title = ""; let content = ""; let cur = url; let seen = {};
    for (let i = 0; i < 6; i++) {
        if (seen[cur]) break;
        seen[cur] = true;
        let doc = fetchDoc(cur);
        if (!doc) break;
        if (!title) title = doc.select("h1").first().text().trim() || doc.select("h2").first().text().trim() || doc.select("h3").first().text().trim();
        doc.select("script, style").forEach(function (el) { el.remove(); });
        let el = doc.select(CHAP_SEL).first();
        if (el) content += el.html();
        let basePath = pathOf(cur).replace(/(_|-)\d+(\.html)?$/, "$2").replace(/\.html$/, "");
        let next = "";
        doc.select("a[href]").forEach(function (a) {
            let href = absUrl(a.attr("href"), cur);
            let oc = a.attr("onclick") || "";
            let ocm = oc.match(/location\.href='([^']+)'/);
            if (ocm) href = absUrl(ocm[1], cur);
            let t = a.text().trim();
            let p = pathOf(href);
            if ((t === "下一页" || t === "下一頁") && !seen[href]) next = href;
            else if (t.indexOf("下一") === 0 && p.indexOf(basePath + "_") === 0 && /_\d+\.html$/.test(p) && !seen[href] && !next) next = href;
            else if (t.indexOf("下一") === 0 && p.indexOf(basePath + "-") === 0 && /-\d+$/.test(p) && !seen[href] && !next) next = href;
        });
        if (!next) break;
        cur = next;
    }
    if (!content || content.replace(/<[^>]+>/g, "").trim().length < 100) return Response.error("No content (may be VIP/login chapter)");
    return Response.success(content, title);
}
