load('config.js');
function execute(query, page) {
    query = query || ""; page = page || "1";
    let doc = null; let url = "";
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        url = pageUrl(normalizeUrl(query), page);
        doc = fetchDoc(url);
    } else if (SEARCH && SEARCH.method === "GBKPOST") {
        url = BASE_URL + SEARCH.url;
        let parts = [];
        if (SEARCH.extra) { for (let k in SEARCH.extra) parts.push(k + "=" + encodeURIComponent(SEARCH.extra[k])); }
        parts.push(SEARCH.field + "=" + gbkEncode(query));
        let response = fetch(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "Referer": BASE_URL + "/" }, body: parts.join("&") });
        if (!response.ok) return Response.error("HTTP " + response.status);
        doc = response.html(CHARSET);
    } else if (SEARCH && SEARCH.method === "GBKGET") {
        url = BASE_URL + SEARCH.url.replace("{q}", gbkEncode(query));
        doc = fetchDoc(url);
    } else if (SEARCH && SEARCH.method === "POST") {
        url = BASE_URL + SEARCH.url;
        let body = {};
        if (SEARCH.extra) { for (let k in SEARCH.extra) body[k] = SEARCH.extra[k]; }
        body[SEARCH.field] = query;
        let response = fetch(url, { method: "POST", body: body });
        if (!response.ok) return Response.error("HTTP " + response.status);
        doc = response.html(CHARSET);
    } else if (SEARCH) {
        url = SEARCH.url.replace("{q}", encodeURIComponent(query)).replace("{page}", page);
        if (url.indexOf("http") !== 0) url = BASE_URL + url;
        doc = fetchDoc(url);
    } else {
        let pool = [], seenPool = {};
        let inputs = ["/"];
        try { (GENRES || []).slice(0, 2).forEach(function (t) { if (t.input) inputs.push(t.input); }); } catch (e) {}
        for (let i = 0; i < inputs.length; i++) {
            let u2 = normalizeUrl(inputs[i]);
            let d2 = fetchDoc(u2);
            if (!d2) continue;
            parseItems(d2, u2).forEach(function (it) { if (!seenPool[it.link]) { seenPool[it.link] = 1; pool.push(it); } });
        }
        return Response.success(auditFilterSearch(pool, query, true), "");
    }
    if (!doc) return Response.error("Fetch failed: " + url);
    let items = parseItems(doc, url);
    if (query.indexOf("/") !== 0 && query.indexOf("http") !== 0) items = auditFilterSearch(items, query, false);
    let next = "";
    if (items.length > 0 && PAGE_MODE !== "none" && (hasNext(doc, page) || items.length >= 20)) next = String(parseInt(page) + 1);
    return Response.success(items, next);
}
