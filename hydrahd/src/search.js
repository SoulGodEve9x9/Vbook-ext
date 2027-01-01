load('config.js');
function execute(query, page) {
    query = query || "";
    page = page || "1";
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        url = pageUrl(normalizeUrl(query), page);
    } else if (query === "") {
        url = pageUrl(BASE_URL + "/", page);
    } else {
        let base = BASE_URL + SEARCH_TMPL.replace("{q}", encodeURIComponent(query));
        url = pageUrl(base, page);
    }
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Cannot load " + url);
    let items = parseList(doc);
    let hasNext = items.length >= 5 && doc.select("a[href]").size() > 0;
    return Response.success(items, hasNext ? String(parseInt(page) + 1) : "");
}
