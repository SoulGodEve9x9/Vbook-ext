load('config.js');
function pageContent(html) {
    let parts = [], re = /qsbs\.bb\('([^']+)'\)/g, m;
    while ((m = re.exec(html)) !== null) { try { parts.push(b64Utf8(m[1])); } catch (e) {} }
    return parts.join("\n");
}
function execute(url) {
    url = normalizeUrl(url);
    let parts = [], current = url, guard = 0, seen = {};
    while (current && guard < 10 && !seen[current]) {
        seen[current] = 1; guard++;
        let response = fetchDoc(current);
        if (!response) break;
        let html = response.text();
        let content = pageContent(html);
        if (!content) {
            let el = response.html().select(".word_read, #content, .content").first();
            if (el) { el.select("h3, script, ins").remove(); content = el.html(); }
        }
        if (content) parts.push(content);
        let next = "";
        response.html().select("a").forEach(function (a) {
            if (cleanText(a.text()) !== "下一章" || !a.attr("href")) return;
            let u = normalizeUrl(a.attr("href"));
            // sub-page of same chapter contains _<page> before .html and same chapter id
            if (/_\d+\.html$/.test(u) || /\/\d+_\d+\.html$/.test(u)) next = u;
        });
        // only follow when next is a sub-page: strip sub-page suffix and compare chapter id
        if (next) {
            let curId = (current.match(/(\d+)(?:_\d+)?\.html$/) || [])[1];
            let nextBase = next.replace(/_\d+\.html$/, ".html");
            let nextId = (nextBase.match(/(\d+)\.html$/) || [])[1];
            if (curId !== nextId && current.indexOf("_") === -1) next = "";
            if (next === current) next = "";
        }
        current = next;
    }
    let out = parts.join("\n");
    if (!out || out.replace(/<[^>]+>/g, "").trim().length < 50) return Response.error("Empty chapter");
    return Response.success(out);
}
