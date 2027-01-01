load('config.js');
function execute() {
    let items = homeThreads();
    if (!items || !items.length) return Response.error("Không tải được Tinhte");
    return Response.success([
        { id: "top", type: "thread_list", title: "Nổi bật", items: items.slice(0, 10) },
        { id: "more", type: "thread_list", title: "Bài mới", script: "search.js", input: "/latest" }
    ]);
}
