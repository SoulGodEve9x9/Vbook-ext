load('config.js');
function execute() {
    let data = fetchJson(BASE_URL + "/latest.json?page=0");
    if (!data) return Response.error("Không tải được danh sách");
    return Response.success([
        { id: "latest", type: "thread_list", title: "Chủ đề mới", items: topicItems(data).slice(0, 10) },
        { id: "more", type: "thread_list", title: "Tất cả", script: "search.js", input: "/latest" }
    ]);
}
