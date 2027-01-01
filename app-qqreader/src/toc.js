load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/book-detail\/(\d+)/);
    if (!m) return Response.error("Bad detail url");
    let doc = fetchDoc(BASE_URL + "/book-chapter/" + m[1]);
    if (!doc) return Response.error("Fetch failed");
    let map = {};
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        let cm = href.match(new RegExp("/book-read/" + m[1] + "/(\\d+)"));
        if (!cm) return;
        let name = cleanText(el.text()).replace(/\s*更新时间.*$/, "").trim();
        if (!name || name === "开始阅读") return;
        if (!map[cm[1]] || name.length > map[cm[1]].name.length)
            map[cm[1]] = { name: name, url: BASE_URL + "/book-read/" + m[1] + "/" + cm[1], description: "", lock: false, pay: false };
    });
    let ids = [];
    for (let k in map) ids.push(parseInt(k));
    ids.sort(function (a, b) { return a - b; });
    let chapters = [];
    for (let i = 0; i < ids.length; i++) chapters.push(map[String(ids[i])]);
    if (!chapters.length) return Response.error("No chapters");
    return Response.success(chapters);
}
