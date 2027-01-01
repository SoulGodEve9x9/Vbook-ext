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
        let resp = fetch(BASE_URL + "/e/search/index.php", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded", "Referer": BASE_URL + "/lishizhuanji/" },
            body: "tbname=bookname&show=title%2Cwriter&tempid=1&keyboard=" + encodeURIComponent(query)
        });
        if (!resp.ok) return Response.error("HTTP " + resp.status);
        let found = parseList(resp.html(), BASE_URL + "/e/search/index.php");
        if (!found.length) return Response.error("Không tìm thấy \"" + query + "\" trong Lịch sử truyền ký");
        return Response.success(found, "");
    }
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let items = parseList(doc, url);
    let next = "";
    if (items.length >= 3 && (hasNextPage(doc, page) || (FORCE_NEXT_MIN > 0 && items.length >= FORCE_NEXT_MIN))) {
        next = String(parseInt(page) + 1);
    }
    return Response.success(items, next);
}
