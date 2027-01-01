load('config.js');
function execute(query, page) {
    query = query || "/latest";
    let n = parseInt(page) || 1;
    let url = API + "&limit=20&offset=" + ((n - 1) * 20);
    if (query.indexOf("author:") === 0) url += "&author=" + encodeURIComponent(query.substring(7));
    else if (query.charAt(0) !== "/") url += "&title=" + encodeURIComponent("^" + query);
    let data = fetchJson(url);
    if (!data && query.charAt(0) !== "/" && query.indexOf("author:") !== 0) {
        data = fetchJson(API + "&limit=20&author=" + encodeURIComponent(query));
    }
    if (!data) return Response.error("Không tải được LibriVox");
    let items = bookItems(data.books || []);
    return Response.success(items, items.length >= 20 ? String(n + 1) : "");
}
