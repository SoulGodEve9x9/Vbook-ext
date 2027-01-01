load('config.js');
function execute(query, page) {
    query = query || "";
    page = page || "1";
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        url = buildPageUrl(normalizeUrl(query), page);
    } else if (SEARCH_TEMPLATE) {
        url = BASE_URL + SEARCH_TEMPLATE.replace("{q}", encodeURIComponent(query)).replace("{page}", page);
        if (SEARCH_TEMPLATE.indexOf("{page}") === -1 && parseInt(page) > 1) url = buildPageUrl(url, page);
    } else {
        if (parseInt(page) > 1) return Response.success([], "");
        let found = keywordSearch(query, ["/en/people", "/en/eras"]);
        if (!found.length) return Response.error("Không tìm thấy \"" + query + "\" trong danh mục của site");
        return Response.success(found, "");
    }
    let response = fetch(url);
    if (!response.ok && query.indexOf("/") !== 0 && query.indexOf("http") !== 0) {
        // Real search endpoint blocked/down: fall back to filtering home listing.
        let hr = fetch(BASE_URL + "/");
        if (hr.ok) return Response.success(auditFilterSearch(parseList(hr.html(), BASE_URL + "/"), query, true), "");
    }
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let items = parseList(doc, url);
    if (query.indexOf("/") !== 0 && query.indexOf("http") !== 0) items = auditFilterSearch(items, query, !SEARCH_TEMPLATE);
    let next = "";
    if (items.length >= 3 && (hasNextPage(doc, page) || (FORCE_NEXT_MIN > 0 && items.length >= FORCE_NEXT_MIN))) {
        next = String(parseInt(page) + 1);
    }
    return Response.success(items, next);
}
