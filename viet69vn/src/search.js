load('config.js');
function execute(query, page) {
    query = query || ""; page = parseInt(page) || 1;
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0 || query === "") {
        url = query === "" ? BASE_URL + LIST_PATH : normalizeUrl(query);
        if (page > 1) url = url + (url.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
    } else {
        url = BASE_URL + SEARCH_PATH + encodeURIComponent(query) + (page > 1 ? "&page=" + page : "");
    }
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseList(response.html());
    return Response.success(items, items.length >= 5 ? String(page + 1) : "");
}
