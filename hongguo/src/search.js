load('config.js');
function execute(query, page) {
    query = query || "";
    page = page || "1";
    let url;
    let isList = query.indexOf("/") === 0 || query.indexOf("http") === 0;
    if (isList) {
        let path = query.indexOf("http") === 0 ? query.replace(/^https?:\/\/[^\/]+/i, "") : query;
        url = listUrl(path, page);
    } else if (SITE.searchPost) {
        let r = fetch(BASE_URL + SITE.searchPath, {
            method: "POST",
            headers: { "User-Agent": UserAgent.chrome(), "Referer": BASE_URL + "/",
                       "Content-Type": "application/x-www-form-urlencoded" },
            body: SITE.searchPost + "=" + encodeURIComponent(query)
        });
        if (!r.ok) return Response.error("HTTP " + r.status);
        let items0 = parseCards(r.html());
        return Response.success(items0, "");
    } else {
        url = BASE_URL + SITE.searchPath.replace("{q}", encodeURIComponent(query)).replace("{page}", page);
    }
    let path0 = isList ? (query.indexOf("http") === 0 ? query.replace(/^https?:\/\/[^\/]+/i, "") : query) : "";
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = path0.indexOf("/rank/") === 0 ? parseRank(response.html()) : parseCards(response.html());
    if (!items.length) items = parseCards(response.html());
    let hasNext = false;
    if (isList && (query.indexOf("{page}") >= 0 || SITE.pageSuffix) && items.length >= 5) hasNext = true;
    return Response.success(items, hasNext ? String(parseInt(page, 10) + 1) : "");
}
