load('config.js');
function execute(query, page) {
    query = query || "";
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) url = normalizeUrl(query);
    else if (!query) url = BASE_URL + "/";
    else url = BASE_URL + "/search?kw=" + encodeURIComponent(query) + "&t=1";
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Fetch failed");
    let items = parseItems(doc);
    if (!items.length) return Response.error("No items");
    return Response.success(items, "");
}
