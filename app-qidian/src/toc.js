load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/book\/(\d+)/);
    if (!m) return Response.error("Bad detail url");
    let doc = fetchDoc(BASE_URL + "/book/" + m[1] + "/catalog/");
    if (!doc) return Response.error("Fetch failed");
    let map = {}; let order = [];
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        let cm = href.match(new RegExp("/chapter/" + m[1] + "/(\\d+)"));
        if (!cm) return;
        let raw = cleanText(el.text());
        // Chương VIP chưa mua có class _unPay_ (guest); đã mua thì class này mất.
        let vip = (el.attr("class") || "").indexOf("_unPay_") !== -1 ||
            (raw.indexOf("VIP") !== -1 && raw.indexOf("免费") === -1);
        let name = raw.replace(/\s*App免费\s*$/, "").replace(/\s*免费\s*$/, "").replace(/\s*VIP\s*$/, "").replace(/\d{4}-\d{2}-\d{2}.*$/, "").trim();
        if (!name) name = "Chapter " + cm[1];
        if (map[cm[1]]) {
            let idx = order.indexOf(cm[1]);
            if (idx !== -1) order.splice(idx, 1);
        }
        map[cm[1]] = { name: name, url: BASE_URL + "/chapter/" + m[1] + "/" + cm[1] + "/", description: vip ? (hasAuth() ? "VIP (đọc nếu tài khoản đã mua)" : "VIP — đăng nhập + mua để đọc") : "", lock: vip, pay: vip };
        order.push(cm[1]);
    });
    let chapters = [];
    for (let i = 0; i < order.length; i++) chapters.push(map[order[i]]);
    if (!chapters.length) return Response.error("No chapters");
    return Response.success(chapters);
}
