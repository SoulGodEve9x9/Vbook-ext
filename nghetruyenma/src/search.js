load('config.js');
function execute(query, page) {
    query = query || "/latest";
    let n = parseInt(page) || 1;
    let url = BASE_URL + "/wp-json/wp/v2/posts?per_page=20&page=" + n +
        "&_embed=wp:featuredmedia&_fields=link,title,excerpt,_links,_embedded";
    if (query.indexOf("cat:") === 0) url += "&categories=" + query.substring(4);
    else if (query.charAt(0) !== "/") url += "&search=" + encodeURIComponent(query);
    let posts = fetchJson(url);
    if (!posts) return Response.error("Không tải được danh sách");
    return Response.success(wpItems(posts), posts.length >= 20 ? String(n + 1) : "");
}
