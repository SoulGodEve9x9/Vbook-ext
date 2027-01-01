load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/book2\/(\d+)/);
    if (!m) return Response.error("Bad detail url");
    let doc = fetchDoc(BASE_URL + "/book2/" + m[1] + "?more=0&whole=1");
    if (!doc) return Response.error("Fetch failed");
    let map = {}; let order = [];
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        let cm = href.match(new RegExp("^/book2/" + m[1] + "/(\\d+)$"));
        let vm = href.match(new RegExp("^/vip/" + m[1] + "/(\\d+)"));
        let n = cm ? cm[1] : (vm ? vm[1] : null);
        if (!n) return;
        let name = cleanText(el.text());
        if (!name) name = "第" + n + "章";
        if (!map[n]) {
            map[n] = { name: name, url: BASE_URL + "/book2/" + m[1] + "/" + n, description: vm ? (hasAuth() ? "VIP (đọc nếu tài khoản đã mua)" : "VIP — đăng nhập + mua để đọc") : "", lock: !!vm, pay: !!vm };
            order.push(parseInt(n));
        }
    });
    order.sort(function (a, b) { return a - b; });
    let chapters = [];
    for (let i = 0; i < order.length; i++) chapters.push(map[String(order[i])]);
    if (!chapters.length) return Response.error("No chapters");
    return Response.success(chapters);
}
