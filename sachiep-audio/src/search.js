load('config.js');
function execute(query, page) {
    query = query || ""; page = parseInt(page) || 1;
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0 || query === "") {
        url = query === "" ? BASE_URL + "/" : normalizeUrl(query);
    } else {
        url = BASE_URL + "/search?q=" + encodeURIComponent(query);
    }
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseList(response.html());
    return Response.success(items, "");
}
