load('config.js');
function execute(query, page) {
    query = query || "cat:co-tich-viet-nam";
    let n = parseInt(page) || 1;
    let url;
    if (query.indexOf("cat:") === 0) url = BASE_URL + "/api/stories.php?cat=" + encodeURIComponent(query.substring(4)) + "&page=" + n + "&per=20";
    else if (query.charAt(0) === "/") url = BASE_URL + "/api/stories.php?cat=co-tich-viet-nam&page=" + n + "&per=20";
    else url = BASE_URL + "/api/stories.php?q=" + encodeURIComponent(query) + "&page=" + n;
    let data = fetchJson(url);
    if (!data || !data.ok) return Response.error("Không tải được danh sách");
    let items = storyItems(data.stories || []);
    return Response.success(items, n < (data.totalPages || 1) ? String(n + 1) : "");
}
