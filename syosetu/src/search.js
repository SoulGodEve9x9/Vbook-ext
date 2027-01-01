load('config.js');
function execute(query, page) {
    query = query || ""; page = parseInt(page) || 1;
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        url = pageUrl(normalizeUrl(query), page);
    } else if (SEARCH_URL) {
        url = SEARCH_URL.split("{q}").join(encodeURIComponent(query)).split("{page}").join(String(page));
        url = absUrl(url);
    } else {
        url = pageUrl(normalizeUrl("https://yomou.syosetu.com/search.php?word=&order=hyoka"), page);
    }
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseItems(response.html());
    let next = (PAGE_STYLE !== "none" && items.length >= 5) ? String(page + 1) : "";
    return Response.success(items, next);
}
