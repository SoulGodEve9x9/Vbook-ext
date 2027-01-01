load('config.js');
function execute(url) {
    url = normalizeUrl(url);
    if (TOC_MODE === "self") {
        return Response.success([{ name: "Đọc / Xem", url: url, description: "", lock: false, pay: false }]);
    }
    let fetchUrl = url;
    if (FILTER_UNDERAGE && fetchUrl.indexOf("view_adult") === -1) fetchUrl += (fetchUrl.indexOf("?") === -1 ? "?" : "&") + "view_adult=true";
    let response = fetch(fetchUrl);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    if (TOC_MODE === "aff") {
        let items = []; let seen = {};
        doc.select("select.chapter-select option").forEach(function (o) {
            let v = o.attr("value");
            if (!v || seen[v]) return;
            seen[v] = true;
            let u = url.split("?")[0] + "?no=" + (url.match(/[?&]no=(\d+)/) || [])[1] + "&chapter=" + v;
            items.push({ name: cleanText(o.text()) || ("Chapter " + v), url: u, description: "", lock: false, pay: false });
        });
        if (items.length) return Response.success(items);
    }
    if (TOC_MODE === "ao3") {
        let wid = (url.match(/\/works\/(\d+)/) || [])[1];
        let nav = fetch(BASE_URL + "/works/" + wid + "/navigate?view_adult=true");
        if (nav.ok) doc = nav.html();
        let items = []; let seen = {};
        doc.select("a[href]").forEach(function (a) {
            let href = absUrl(a.attr("href"), url).split("#")[0];
            let m = href.match(new RegExp("/works/" + wid + "/chapters/(\\d+)"));
            if (!m || seen[href]) return;
            let name = cleanText(a.text());
            if (!name || name.length > 160) return;
            seen[href] = true;
            items.push({ name: name, url: href + "?view_adult=true", description: "", lock: false, pay: false });
        });
        if (items.length === 0) items.push({ name: "Chapter 1", url: url + (url.indexOf("?") === -1 ? "?" : "&") + "view_adult=true", description: "", lock: false, pay: false });
        return Response.success(items);
    }
    if (TOC_MODE === "mc") {
        let items2 = []; let seen2 = {};
        doc.select("a[href]").forEach(function (a) {
            let href = a.attr("href");
            if (!/^[A-Za-z0-9_-]+\.html$/.test(href) || href === "index.html") return;
            let u = absUrl(href, url);
            if (seen2[u]) return; seen2[u] = true;
            items2.push({ name: cleanText(a.text()) || href.replace(/\.html$/, ""), url: u, description: "", lock: false, pay: false });
        });
        if (items2.length) return Response.success(items2);
    }
    let items = parseTocLinks(doc, url);
    if (items.length === 0) items = [{ name: "Đọc / Xem", url: url, description: "", lock: false, pay: false }];
    return Response.success(items);
}
