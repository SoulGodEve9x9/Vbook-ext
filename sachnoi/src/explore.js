load('config.js');
function execute() {
    let posts = fetchJson(BASE_URL + "/wp-json/wp/v2/posts?per_page=10&_embed=wp:featuredmedia&_fields=link,title,excerpt,_links,_embedded");
    if (!posts) return Response.error("Không tải được danh sách");
    return Response.success([
        { id: "latest", type: "grid", title: "Mới nhất", items: wpItems(posts) },
        { id: "more", type: "grid", title: "Tất cả", script: "search.js", input: "/latest" }
    ]);
}
