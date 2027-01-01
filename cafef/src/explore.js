load('config.js');
function execute() {
    let items = feedItems(HOME_FEED);
    if (!items) return Response.error("Không tải được RSS");
    return Response.success([
        { id: "top", type: "news_hero", title: "Tiêu điểm", items: items.slice(0, 5) },
        { id: "latest", type: "news_list", title: "Mới nhất", script: "search.js", input: HOME_FEED }
    ]);
}
