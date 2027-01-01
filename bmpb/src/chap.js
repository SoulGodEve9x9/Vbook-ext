load('config.js');
function chapterHtml(html) {
    let m = html.match(/\$\('#booktxthtml'\)\.html\(x\("([^"]+)","([^"]+)","([^"]+)"\)\)/);
    if (m) {
        try { return aesCbcDecryptUtf8(unescapeJsonStr(m[1]), m[2], unescapeJsonStr(m[3])); } catch (e) {}
    }
    return "";
}
function execute(url) {
    url = normalizeUrl(url);
    let base = url.replace(/_\d+\.html$/, ".html");
    let parts = [], current = url, guard = 0;
    while (current && guard < 8) {
        guard++;
        let response = fetchDoc(current);
        if (!response) break;
        let html = response.text();
        let content = chapterHtml(html);
        if (!content) {
            let doc = response.html();
            content = doc.select("#booktxthtml").html() || doc.select("#chaptercontent").html() || "";
            content = content.replace(/<p>[^<]*(提示您|更多内容加载中|本站只支持)[^<]*<\/p>/g, "");
        }
        if (content) parts.push(content);
        // next sub-page of same chapter: <base>_<n>.html
        let next = "", curNum = 1;
        let cm = current.match(/_(\d+)\.html$/); if (cm) curNum = parseInt(cm[1]);
        let doc2 = response.html();
        doc2.select("a").forEach(function (a) {
            let href = a.attr("href"); if (!href) return;
            let u = normalizeUrl(href);
            let mm = u.match(/_(\d+)\.html$/);
            if (mm && u.replace(/_\d+\.html$/, ".html") === base && parseInt(mm[1]) === curNum + 1) next = u;
        });
        current = next;
    }
    let out = parts.join("\n");
    out = out.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<ins[\s\S]*?<\/ins>/g, "");
    if (!out || out.replace(/<[^>]+>/g, "").trim().length < 50) return Response.error("Empty chapter");
    return Response.success(out);
}
