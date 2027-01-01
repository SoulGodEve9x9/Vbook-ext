load('config.js');
function pageUrl(url, page) {
    if (page <= 1 || PAGE_MODE === "none") return url;
    if (PAGE_MODE === "query_page") return url + (url.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
    if (PAGE_MODE === "query_paged") return url + (url.indexOf("?") === -1 ? "?" : "&") + "paged=" + page;
    if (PAGE_MODE === "slash_page") { if (url.indexOf("?") !== -1) return url + "&paged=" + page; return url.replace(/\/+$/, "") + "/page/" + page; }
    if (PAGE_MODE === "path_num") return url.replace(/\/+$/, "") + "/" + page;
    return url;
}
function execute(query, page) {
    query = query || "";
    let pageNum = parseInt(page) || 1;
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        url = normalizeUrl(query);
    } else if (query === "") {
        url = BASE_URL + LIST_PATH;
    } else {
        let slug = query.toLowerCase().replace(/\s+/g, "-");
        url = BASE_URL + SEARCH_TPL.replace("{q}", encodeURIComponent(query)).replace("{qslug}", encodeURIComponent(slug));
    }
    url = pageUrl(url, pageNum);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();
    let items = parseListing(doc, url);
    let next = "";
    if (PAGE_MODE !== "none" && items.length >= 5) {
        let html = doc.html();
        let marker = new RegExp("(page=|/page/|paged=)" + (pageNum + 1) + "([^0-9]|$)");
        if (marker.test(html) || items.length >= 20) next = String(pageNum + 1);
    }
    return Response.success(items, next);
}
