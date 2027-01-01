load('config.js');
function decodeSafe(s) {
    try { return decodeURIComponent(String(s)); } catch (e) { return String(s); }
}
// Detail token: last path segment of the detail URL, e.g. bgmdetail/0WcDDE.html
// -> 0WcDDE, category/demon-slayer-...-arc/ -> demon-slayer-...-arc.
function detailToken(url) {
    let path = String(url).replace(/[?#].*$/, "").replace(/\/+$/, "");
    let seg = path.split("/").pop() || "";
    return decodeSafe(seg).replace(/\.html$/, "");
}
// Series key of an episode path, e.g. /bgmplay/0WcDDE-1-12.html -> 0WcDDE-1-12,
// /demon-slayer-...-arc-episode-8-english-subbed/ -> demon-slayer-...-arc.
function epSeriesKey(path) {
    let p = decodeSafe(path).replace(/[?#].*$/, "").replace(/\/+$/, "").replace(/\.html$/, "");
    p = p.replace(/-(?:episode|tap)-\d+[^\/]*$/, "");
    p = p.replace(/\/(?:episode|tap)-[^\/]+$/, "");
    return p.split("/").pop() || "";
}
function epNumberOf(url) {
    let m = String(url).match(/-(?:episode|tap)-(\d+)/i);
    if (m) return parseInt(m[1]);
    m = String(url).match(/-(\d+)(?:\.html)?\/?(?:[?#].*)?$/);
    return m ? parseInt(m[1]) : 0;
}
function execute(url) {
    url = normalizeUrl(url);
    if (SITE.mode === "archive" || SITE.mode === "nasa" || SITE.mode === "peertube" || SITE.mode === "epstream" || SITE.mode === "wpdm1" || SITE.mode === "eso") {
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
    // Fallback episode-link scan. Detail pages also link episodes of related
    // titles (gogoanime.by sample: 8 own + 8 related), so keep only links
    // whose series key is this detail's token (exact, or token + "-" +
    // server/episode suffix as in bgmplay/<id>-1-12.html).
    let token = detailToken(url);
    let doc = response.html();
    let epRe = new RegExp(SITE.epRe);
    let byUrl = {}; let list = [];
    doc.select("a[href]").forEach(function (el) {
        let link = absUrl(el.attr("href") || "");
        let path = link.replace(/^https?:\/\/[^\/]+/i, "");
        if (!epRe.test(path) || byUrl[link]) return;
        let key = epSeriesKey(path);
        if (token && key !== token && key.indexOf(token + "-") !== 0) return;
        byUrl[link] = true;
        list.push({ name: (el.text() || "").replace(/\s+/g, " ").trim(), url: link, _n: epNumberOf(path) });
    });
    if (SITE.dedupeEp) {
        // Dedupe by episode number (last number: bgmplay/<id>-<server>-<ep>),
        // not the first number, which is the server index and collapsed
        // every episode of a server into one.
        let byNum = {}; let deduped = [];
        list.forEach(function (item) {
            let key = item._n ? String(item._n) : item.url;
            if (!byNum[key]) { byNum[key] = true; deduped.push(item); }
        });
        list = deduped;
    }
    let allNum = list.length > 1;
    for (let i = 0; i < list.length; i++) if (!list[i]._n) allNum = false;
    if (allNum) list.sort(function (a, b) { return a._n - b._n; });
    list.forEach(function (item, i) {
        if (!item.name || item.name.length > 30) item.name = "Tập " + (item._n || (i + 1));
        delete item._n;
    });
    if (list.length === 0) list.push({ name: "Tập 1", url: url });
    return Response.success(list);
}
