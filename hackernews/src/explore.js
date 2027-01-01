load('config.js');
function execute() {
    let data = fetchJson(API + "/search?tags=front_page&hitsPerPage=10");
    if (!data) return Response.error("Không tải được Hacker News");
    return Response.success([
        { id: "top", type: "thread_list", title: "Front page", items: hitItems(data.hits || []) },
        { id: "more", type: "thread_list", title: "Tất cả", script: "search.js", input: "front_page" }
    ]);
}
