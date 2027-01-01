load('config.js');
function execute(url) {
    let alias = aliasOf(url);
    let r = fetch(BASE + "/en/comic/" + alias, { headers: pageHeaders() });
    if (!r.ok) return Response.error("HTTP " + r.status);
    let text = unescapeRsc(r.text());
    let now = new Date().getTime();
    let re = /\{"id":(\d+),"name":"([^"]*)","seq":(\d+),"coin":(\d+)([^}]*?)\}/g;
    let m, chapters = [], seen = {};
    while ((m = re.exec(text)) !== null) {
        let name = m[2], coin = parseInt(m[4], 10);
        let fm = m[5].match(/"freedAt":(\d+)/);
        let freedAt = fm ? parseInt(fm[1], 10) : 0;
        let isFree = coin === 0 || (freedAt > 0 && freedAt <= now);
        // Guest giữ nguyên: chỉ liệt kê tập free/freed. Đã đăng nhập:
        // hiện cả tập coin, đánh dấu lock/pay.
        if (!isFree && !hasAuth()) continue;
        if (seen[name]) continue;
        seen[name] = 1;
        let tm = text.substring(m.index, m.index + 400).match(/"display":\{"displayName":"([^"]*)","title":"([^"]*)"/);
        let title = tm ? tm[2] : ("Episode " + name);
        chapters.push({
            name: isFree ? title + " (free)" : title,
            url: BASE + "/en/comic/" + alias + "/" + name,
            description: isFree ? "Free" : ("Khoá " + coin + " coin — mua trên web/app Lezhin trước (extension không tự trừ coin)"),
            lock: !isFree,
            pay: !isFree,
            host: BASE
        });
    }
    chapters.reverse();
    if (chapters.length === 0) return Response.error(hasAuth() ? "Không lấy được mục lục Lezhin (kiểm tra đăng nhập trong cấu hình)" : "Truyện này chưa có tập free cho guest (tập còn lại khoá coin)");
    return Response.success(chapters);
}
