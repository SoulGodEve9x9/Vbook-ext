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
            body: SITE.searchPost + "=" + encodeURIComponent(query) + (SITE.searchPostExtra || "")
        });
        if (!r.ok) return Response.error("HTTP " + r.status);
        return Response.success(parseCards(r.html()), "");
    } else {
        url = BASE_URL + SITE.searchPath.replace("{q}", encodeURIComponent(query)).replace("{page}", page);
    }
    let response = fetchPage(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseCards(response.html());
    let hasNext = false;
    if (isList && (query.indexOf("{page}") >= 0 || SITE.pageSuffix) && items.length >= 5) hasNext = true;
    return Response.success(items, hasNext ? String(parseInt(page, 10) + 1) : "");
}
