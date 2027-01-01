load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let html = response.text();
    let slug = url.replace(/\/+$/, "").split("/").pop();
    let total = 0;
    let tm = html.match(/<strong[^>]*>\s*(\d+)\s*<\/strong>\s*chương/);
    if (tm) total = parseInt(tm[1]);
    let doc = Html.parse(html);
    let toc = parseToc(doc, url);
    if (!total || total <= toc.length || total > 20000) return Response.success(toc);
    let byNum = {};
    toc.forEach(function (c) { let n = chapNum(c.url, c.name); if (n > 0) byNum[n] = c; });
    let items = [];
    for (let i = 1; i <= total; i++) {
        if (byNum[i]) items.push(byNum[i]);
        else items.push({ name: "Chương " + i, url: BASE_URL + "/" + slug + "/chuong-" + i, description: "", lock: false, pay: false });
    }
    return Response.success(items);
}
