load('config.js');
function pageUrl(url, page) {
    if (page <= 1 || PAGE_MODE === "none") return url;
    return url;
}
function execute(query, page) {
    query = query || "";
    if (query.indexOf("/") === 0 || query.indexOf("http") === 0) {
        let url = normalizeUrl(query);
        let response = fetch(url);
        if (!response.ok) return Response.error("HTTP " + response.status);
        return Response.success(parseListing(response.html(), url), "");
    }
    if (query === "") {
        let url = BASE_URL + LIST_PATH;
        let response = fetch(url);
        if (!response.ok) return Response.error("HTTP " + response.status);
        return Response.success(parseListing(response.html(), url), "");
    }
    // Real search: HTMX POST admin-ajax action=search, field query, nonce in page form.
    let home = fetch(BASE_URL + "/");
    let nonce = "";
    if (home.ok) {
        let m = home.text().replace(/&#038;/g, "&").match(/admin-ajax\.php\?nonce=([A-Za-z0-9]+)&action=search/);
        if (m) nonce = m[1];
    }
    let endpoint = BASE_URL + "/wp-admin/admin-ajax.php?action=search" + (nonce ? "&nonce=" + nonce : "");
    let response = fetch(endpoint, { method: "POST", headers: { "Referer": BASE_URL + "/", "HX-Request": "true", "X-Requested-With": "XMLHttpRequest", "Content-Type": "application/x-www-form-urlencoded" }, body: "query=" + encodeURIComponent(query) });
    if (!response.ok) return Response.error("HTTP " + response.status);
    let items = parseListing(response.html(), BASE_URL + "/");
    return Response.success(items, "");
}
