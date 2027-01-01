load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    if (SITE.mode === "archive" || SITE.mode === "nasa" || SITE.mode === "peertube" || SITE.mode === "loc" || SITE.mode === "epstream" || SITE.mode === "epstream404" || SITE.mode === "wpdm1" || SITE.mode === "eso") {
        return Response.success([{ name: "Xem video", url: url }]);
    }
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let text = response.text();
    if (SITE.mode === "zip0") {
        // Watch page payload: episodes:[{name:"第01集",url:"...m3u8"},...]
        let items = []; let re = /\{name:"([^"]+)",url:"([^"]+)"\}/g; let m; let i = 0;
        let base = url.replace(/&episode=\d+/, "");
        while ((m = re.exec(text))) { i++; items.push({ name: m[1], url: base + "&episode=" + i }); }
        if (items.length > 0) return Response.success(items);
    }
    if (SITE.mode === "streamlist") {
        // Detail page embeds free episode streams in order.
        let streams = findStreams(text);
        let items = [];
        streams.forEach(function (s, i) { items.push({ name: "Tập " + (i + 1), url: url + "#ep=" + (i + 1) }); });
        if (items.length > 0) return Response.success(items);
    }
    let doc = response.html();
    let epRe = new RegExp(SITE.epRe);
    let byUrl = {}; let list = [];
    doc.select("a[href]").forEach(function (el) {
        let link = absUrl(el.attr("href") || "");
        let path = link.replace(/^https?:\/\/[^\/]+/i, "");
        if (!epRe.test(path) || byUrl[link]) return;
        byUrl[link] = true;
        list.push({ name: (el.text() || "").replace(/\s+/g, " ").trim(), url: link });
    });
    if (SITE.dedupeEp) {
        let byNum = {}; let deduped = [];
        list.forEach(function (item) {
            let m = item.url.match(/(?:tap-|-)(\d+)(?:-|\.html|$)/);
            let key = m ? m[1] : item.url;
            if (!byNum[key]) { byNum[key] = true; deduped.push(item); }
        });
        list = deduped;
    }
    list.forEach(function (item, i) { if (!item.name || item.name.length > 30) item.name = "Tập " + (i + 1); });
    if (list.length === 0) list.push({ name: "Tập 1", url: url });
    return Response.success(list);
}
