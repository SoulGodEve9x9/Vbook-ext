load('config.js');
function execute(query, page) {
    query = query || "/truyen-moi-dang";
    let n = parseInt(page) || 1;
    let url;
    if (query.charAt(0) === "/") url = BASE_URL + query + "?page=" + n;
    else url = BASE_URL + "/search?q=" + encodeURIComponent(query) + "&page=" + n;
    let r = fetch(url);
    if (!r.ok) return Response.error("HTTP " + r.status);
    let items = listItems(r.html());
    return Response.success(items, items.length >= 20 ? String(n + 1) : "");
}
