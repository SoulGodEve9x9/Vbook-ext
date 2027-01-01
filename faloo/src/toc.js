load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = pathOf(url).match(/^\/(\d+)\.html$/);
    if (!m) return Response.error("Bad detail url");
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Fetch failed");
    let map = {};
    doc.select("a[href]").forEach(function (el) {
        let href = absUrl(el.attr("href"), url);
        let cm = pathOf(href).match(new RegExp("^/" + m[1] + "_(\\d+)\\.html$"));
        if (!cm) return;
        let name = el.text().replace(/\s+/g, " ").trim();
        if (!name || name === "点击阅读") return;
        let id = parseInt(cm[1]);
        if (!map[id] || name.length > map[id].name.length) map[id] = { name: name, url: href };
    });
    let ids = [];
    for (let k in map) ids.push(parseInt(k));
    ids.sort(function (a, b) { return a - b; });
    let chapters = [];
    for (let i = 0; i < ids.length; i++) chapters.push({ name: map[ids[i]].name, url: map[ids[i]].url, description: "", lock: false, pay: false });
    if (!chapters.length) return Response.error("No chapters");
    return Response.success(chapters);
}
