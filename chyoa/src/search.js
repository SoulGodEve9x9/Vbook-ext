load('config.js');
function pageUrl(url, page) {
    if (page <= 1 || PAGE_MODE === "none") return url;
    if (PAGE_MODE === "query_page") return url + (url.indexOf("?") === -1 ? "?" : "&") + "page=" + page;
    if (PAGE_MODE === "slash_page") return url.replace(/\/+$/, "") + "/page/" + page + "/";
    if (PAGE_MODE === "path_num") return url.replace(/\/+$/, "") + "/" + page;
    if (PAGE_MODE === "query_p") return url + (url.indexOf("?") === -1 ? "?" : "&") + "p=" + page;
    return url;
}
function execute(query, page) {
    query = query || "";
    let pageNum = parseInt(page) || 1;
    let url;
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) url = normalizeUrl(query);
    else if (/^[\w.-]+\.(php|html?)(\?|$)/.test(query)) url = BASE_URL + "/" + query;
    else if (query === "") url = BASE_URL + LIST_PATH;
    else url = BASE_URL + SEARCH_TPL.replace("{q}", encodeURIComponent(query)).replace("{qslug}", encodeURIComponent(query.toLowerCase().replace(/\s+/g, "-")));
    if (SEARCH_TPL === "__home_filter__" && query && query.indexOf("/") !== 0 && query.indexOf("http") !== 0) {
        let hr = fetch(BASE_URL + LIST_PATH);
        if (!hr.ok) return Response.error("HTTP " + hr.status);
        let all = parseListing(hr.html(), BASE_URL + LIST_PATH);
        let q = query.toLowerCase(); let out = [];
        for (let i = 0; i < all.length; i++) if (all[i].name.toLowerCase().indexOf(q) !== -1) out.push(all[i]);
        return Response.success(out, "");
    }
    url = pageUrl(url, pageNum);
    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseListing(response.html(), url);
    let next = "";
    if (PAGE_MODE !== "none" && items.length >= 5) next = String(pageNum + 1);
    return Response.success(items, next);
}
