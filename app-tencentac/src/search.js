load('config.js');
function execute(query, page) {
    query = query || "";
    let url;
    if (query.indexOf("ac.qq.com/Comic/") !== -1) url = query; else if (query.indexOf("/") === 0 || query.indexOf("http") === 0) url = normalizeUrl(query);
    else if (!query) url = BASE_URL + "/";
    else url = "https://ac.qq.com/Comic/searchList?word=" + encodeURIComponent(query);
    let response = url.indexOf("ac.qq.com/Comic/") !== -1 ? fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36" } }) : authFetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseItems(response.html());
    if (!items.length) return Response.error("No items");
    return Response.success(items, "");
}
