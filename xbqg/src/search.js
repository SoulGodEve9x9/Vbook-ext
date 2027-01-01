load('config.js');
function execute(query, page) {
    query = query || ""; page = page || "1";
    let doc = null; let url = "";
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        url = pageUrl(normalizeUrl(query), page);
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
        return Response.error("Site has no search; use genre/home");
    }
    if (!doc) return Response.error("Fetch failed: " + url);
    let items = parseItems(doc, url);
    let next = "";
    if (items.length > 0 && PAGE_MODE !== "none" && (hasNext(doc, page) || items.length >= 20)) next = String(parseInt(page) + 1);
    return Response.success(items, next);
}
