load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    let m = url.match(/\/comic\/index\/id\/(\d+)/);
    if (!m) return Response.error("Bad detail url");
    let response = authFetch(BASE_URL + "/chapter/index/id/" + m[1] + "/cid/0");
    let html = "";
    if (response.ok) html = response.text();
    if (html.indexOf("data_chapterInfo") === -1) {
        let r2 = authFetch(url);
        if (!r2.ok) return Response.error("HTTP " + r2.status);
        html = r2.text();
    }
    let chapters = [];
    let re = /"cid":(\d+),"seq_no":(\d+),"url":"[^"]*","title":"((?:[^"\\]|\\.)*)"([^}]*)/g;
    let cm;
    let seen = {};
    while ((cm = re.exec(html)) !== null) {
        if (seen[cm[1]]) continue;
        seen[cm[1]] = true;
        let name = cm[3];
        try { name = JSON.parse("\"" + cm[3] + "\""); } catch (e) {}
        let vip = /"vip_state":2/.test(cm[4] || "");
        let canRead = /"canRead":true/.test(cm[4] || "");
        let locked = vip && !canRead;
        chapters.push({ name: name, url: BASE_URL + "/chapter/index/id/" + m[1] + "/cid/" + cm[1],
            description: locked ? (hasAuth() ? "Trả phí (đọc nếu tài khoản đã mua/VIP)" : "Trả phí — đăng nhập + mua/VIP để đọc") : "",
            lock: locked, pay: locked, seq: parseInt(cm[2]) });
    }
    if (!chapters.length) {
        let doc = null;
        let r3 = authFetch(url);
        if (r3.ok) doc = r3.html();
        if (doc) doc.select("a[href]").forEach(function (el) {
            let href = el.attr("href") || "";
            let hm = href.match(new RegExp("^/chapter/index/id/" + m[1] + "/cid/(\\d+)$"));
            if (!hm || seen[hm[1]]) return;
            seen[hm[1]] = true;
            chapters.push({ name: cleanText(el.text()) || ("Chapter " + hm[1]), url: BASE_URL + href, description: "", lock: false, pay: false, seq: chapters.length + 1 });
        });
    }
    chapters.sort(function (a, b) { return a.seq - b.seq; });
    for (let i = 0; i < chapters.length; i++) delete chapters[i].seq;
    if (!chapters.length) return Response.error("No chapters");
    return Response.success(chapters);
}
