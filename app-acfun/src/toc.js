load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/ac(\d+)/);
    if (!m) return Response.error("Link không hợp lệ");
    let r = fetch("https://m.acfun.cn/v/?ac=" + m[1], { headers: authHeaders("https://m.acfun.cn/") });
    let items = [{ name: "Xem video", url: url }];
    if (r.ok) {
        let text = r.text();
        let vm = text.match(/"videoList":\[([^\]]*)\]/);
        if (vm) {
            let parts = vm[1].match(/"title":"([^"]*)"/g) || [];
            if (parts.length > 1) {
                items = [];
                parts.forEach(function (p, i) {
                    let t = p.match(/"title":"([^"]*)"/)[1];
                    items.push({ name: t && t !== "noTitle" ? t : "Phần " + (i + 1), url: url + "?part=" + (i + 1) });
                });
            }
        }
    }
    return Response.success(items);
}
