load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    if (SITE.mode === "wanwuu" || SITE.mode === "rysp") {
        if (SITE.mode === "rysp") {
            let r0 = fetchPage(url);
            if (r0.ok) {
                let eps = [];
                let re = /"chapter_id":\d+,"video_id":\d+,"title":"([^"]+)"/g;
                let text = r0.text();
                let m;
                while ((m = re.exec(text))) eps.push({ name: "Tập " + m[1], url: url + "#ep=" + m[1] });
                if (eps.length > 0) return Response.success(eps);
            }
        }
        return Response.success([{ name: "Xem video", url: url }]);
    }
    let fetchUrl = url;
    if (SITE.tocFromVideo) {
        let vid = url.match(/\/drama\/(\d+)/);
        if (vid) fetchUrl = BASE_URL + "/video/" + vid[1] + "/";
    }
    let response = fetchPage(fetchUrl);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    if (SITE.mode === "gp" || SITE.mode === "fetchplays") {
        let items = [];
        let seen = {};
        doc.select("[ep_slug]").forEach(function (el) {
            let slug = el.attr("ep_slug");
            if (!slug || seen[slug]) return;
            seen[slug] = true;
            let label = (el.text() || "").replace(/\s+/g, " ").trim() || slug;
            items.push({ name: label, url: url + "?ep_slug=" + slug });
        });
        if (items.length === 0) items.push({ name: "Xem video", url: url + "?ep_slug=hd" });
        return Response.success(items);
    }
    let epRe = new RegExp(SITE.epRe);
    let byUrl = {};
    let list = [];
    doc.select("a[href]").forEach(function (el) {
        let href = el.attr("href") || "";
        let link = absUrl(href);
        let path = link.replace(/^https?:\/\/[^\/]+/i, "");
        if (!epRe.test(path)) return;
        if (byUrl[link]) return;
        byUrl[link] = true;
        let label = (el.text() || "").replace(/\s+/g, " ").trim();
        list.push({ name: label, url: link });
    });
    // Detail pages often link related items with the same ep URL shape:
    // keep only episodes carrying this item's own numeric id when some do.
    // If none carry it (ep id differs from detail id), keep the full list.
    let detailId = null;
    let idMatch = url.match(/(?:series_id|video_id)=(\d+)/) || url.match(/GV(\d+)/i) || url.match(/\/id\/(\d+)/) || url.replace(/^https?:\/\/[^\/]+/i, "").match(/(?:^|[^0-9])(\d+)(?:[^0-9]|$)/);
    if (idMatch) detailId = idMatch[1];
    if (detailId && list.length > 1) {
        let ownRe = new RegExp("(^|[^0-9])" + detailId + "([^0-9]|$)");
        let own = list.filter(function (item) { return ownRe.test(item.url.replace(/^https?:\/\/[^\/]+/i, "")); });
        if (own.length > 0 && own.length < list.length) list = own;
    }
    // Multi-line sites repeat each episode per source line: keep first per episode number.
    if (SITE.dedupeEp) {
        let byNum = {};
        let deduped = [];
        list.forEach(function (item) {
            let m = item.url.match(/-(\d+)(?:\.html|\/)?(?:\?.*)?$/) || item.name.match(/(\d+)\s*$/);
            let key = m ? m[1] : item.url;
            if (!byNum[key]) { byNum[key] = true; deduped.push(item); }
        });
        list = deduped;
    }
    // Sort by episode number: base URL = ep 1, /<n>/ or /ep-<n>/ = ep n.
    function epNumOf(item) {
        let m = item.url.match(/\/ep-(\d+)\/?$/) || item.url.match(/\/(\d+)\/?$/);
        if (!m) return 1;
        let n = parseInt(m[1], 10);
        return n > 1000 ? 1 : n;
    }
    list.sort(function (a, b) { return epNumOf(a) - epNumOf(b); });
    list.forEach(function (item, i) {
        if (!item.name || item.name.length > 30 || /^\d+$/.test(item.name)) item.name = "Tập " + epNumOf(item);
    });
    if (list.length === 0) list.push({ name: "Tập 1", url: url });
    return Response.success(list);
}
