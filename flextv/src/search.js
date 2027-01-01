load('config.js');
function execute(query, page) {
    query = query || ""; page = page || "1";
    let pageNum = parseInt(page, 10) || 1;
    if (SITE.mode === "archive" || SITE.mode === "nasa" || SITE.mode === "peertube" || SITE.mode === "loc") {
        let isTab = false;
        SITE.tabs.forEach(function (t) { if (t[1] === query) isTab = true; });
        let items = apiList(query || SITE.listPath, pageNum, !isTab && query !== "");
        if (!items) return Response.error("API error");
        return Response.success(items, items.length >= 10 ? String(pageNum + 1) : "");
    }
    let url; let isList = query.indexOf("/") === 0 || query.indexOf("http") === 0;
    if (isList) {
        let path = query.indexOf("http") === 0 ? query.replace(/^https?:\/\/[^\/]+/i, "") : query;
        url = BASE_URL + path.replace("{page}", page);
    } else {
        url = BASE_URL + SITE.searchPath.replace("{q}", encodeURIComponent(query)).replace("{page}", page);
    }
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseCards(response.html());
    let hasNext = isList && query.indexOf("{page}") >= 0 && items.length >= 5;
    return Response.success(items, hasNext ? String(pageNum + 1) : "");
}
