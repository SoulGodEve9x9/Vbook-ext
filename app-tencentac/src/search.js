load('config.js');
function execute(query, page) {
    query = query || "";
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) url = normalizeUrl(query);
    else if (!query) url = BASE_URL + "/";
    else url = BASE_URL + "/search/index?word=" + encodeURIComponent(query);
    let response = authFetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseItems(response.html());
    if (!items.length) return Response.error("No items");
    return Response.success(items, "");
}
