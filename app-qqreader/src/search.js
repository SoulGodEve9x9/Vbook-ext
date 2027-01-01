load('config.js');
function execute(query, page) {
    query = query || "";
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) url = normalizeUrl(query);
    else url = BASE_URL + "/";
    let doc = fetchDoc(url);
    if (!doc) return Response.error("Fetch failed");
    let items = parseItems(doc);
    if (query && query.indexOf("/") !== 0 && query.indexOf("http") !== 0) {
        let filtered = [];
        for (let i = 0; i < items.length; i++) if (items[i].name.indexOf(query) !== -1) filtered.push(items[i]);
        if (filtered.length) items = filtered;
    }
    if (!items.length) return Response.error("No items");
    return Response.success(items, "");
}
