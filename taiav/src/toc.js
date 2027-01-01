load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    if (SITE.tocMode === "single") {
        return Response.success([{ name: "Xem video", url: url }]);
    }
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    if (SITE.tocMode === "yang") {
        let text = unescapeText(response.text());
        let eps = [];
        let seen = {};
        let re = /"seq"\s*:\s*(\d+)[^}]*?"url"\s*:\s*"([^"]+)"/g;
        let m;
        while ((m = re.exec(text))) {
            let link = absUrl(m[2]);
            if (link.indexOf(url.split("?")[0]) !== 0) continue;
            if (seen[link]) continue;
            seen[link] = true;
            eps.push({ name: "Tập " + m[1], url: link });
        }
        if (eps.length > 0) return Response.success(eps);
        return Response.success([{ name: "Tập 1", url: url }]);
    }
    let doc = response.html();
    if (SITE.tocMode === "x6") {
        let items = [];
        let seenPath = {};
        doc.select(".ep-btn").forEach(function (el) {
            let pid = el.attr("data-pathid") || "0";
            if (seenPath[pid]) return;
            seenPath[pid] = true;
            let label = (el.text() || "").replace(/\s+/g, " ").trim();
            items.push({ name: label || ("Tập " + (items.length + 1)), url: url + "#pathid=" + pid });
        });
        if (items.length === 0) items.push({ name: "Xem video", url: url + "#pathid=0" });
        return Response.success(items);
    }
    let epRe = new RegExp(SITE.epRe);
    let byUrl = {};
    let list = [];
    doc.select("a[href]").forEach(function (el) {
        let link = absUrl(el.attr("href") || "");
        let path = link.replace(/^https?:\/\/[^\/]+/i, "");
        if (!epRe.test(path)) return;
        if (byUrl[link]) return;
        byUrl[link] = true;
        let label = (el.text() || "").replace(/\s+/g, " ").trim();
        list.push({ name: label, url: link });
    });
    // Keep only episodes carrying this item's own id; if none do, the play
    // page only links recommendations, so the item is a single episode.
    let idMatch = url.replace(/^https?:\/\/[^\/]+/i, "").match(/\/id\/(\d+)\//)
        || url.replace(/^https?:\/\/[^\/]+/i, "").match(/(?:^|[^0-9])(\d{2,})(?:[^0-9]|$)/);
    if (idMatch && list.length > 1) {
        let ownRe = new RegExp("(^|[^0-9])" + idMatch[1] + "([^0-9]|$)");
        let own = list.filter(function (item) {
            return ownRe.test(item.url.replace(/^https?:\/\/[^\/]+/i, ""));
        });
        if (own.length > 0 && own.length < list.length) list = own;
        else if (own.length === 0) list = [{ name: "Tập 1", url: url }];
    }
    list.forEach(function (item, i) {
        let nid = item.url.match(/nid\/(\d+)\.html/);
        if (nid) item.name = "Tập " + nid[1];
        else if (!item.name || item.name.length > 30) item.name = "Tập " + (i + 1);
    });
    if (list.length === 0) list.push({ name: "Tập 1", url: url });
    return Response.success(list);
}
