load('config.js');
function execute() {
    let data = fetchJson(BASE_URL + "/hottest.json");
    if (!data) return Response.error("Không tải được Lobsters");
    return Response.success([
        { id: "top", type: "thread_list", title: "Hottest", items: storyItems(data).slice(0, 10) },
        { id: "more", type: "thread_list", title: "Tất cả", script: "search.js", input: "/hottest" }
    ]);
}
