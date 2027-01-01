load('config.js');
function execute() {
    let data = fetchJson(BASE_URL + "/api/stories.php?home=1&n=8");
    if (!data || !data.ok) return Response.error("Không tải được danh sách");
    return Response.success([
        { id: "home", type: "grid", title: "Truyện cho bé", items: storyItems(data.pool || []).slice(0, 20) },
        { id: "more", type: "grid", title: "Cổ tích Việt Nam", script: "search.js", input: "cat:co-tich-viet-nam" }
    ]);
}
