load('config.js');
// Fanqie-style forum discover page: featured Tinhte threads (author, views
// and replies on each item), board chips and a latest list.
function moreList(name, input) { return { type: "list", name: name, script: "search.js", input: input }; }
function execute() {
    let items = homeThreads();
    if (!items || !items.length) return Response.error("Không tải được Tinhte");
    return Response.success([
        { id: "featured", title: "Nổi bật", subtitle: "Chủ đề nổi bật trên Tinhte · Tác giả, lượt xem và trả lời",
            type: "thread_list", items: items.slice(0, 12), more: moreList("Nổi bật", "/promoted") },
        { id: "boards", title: "Chuyên mục", subtitle: "Đi thẳng tới danh sách bạn quan tâm", type: "chip",
            items: [
                { name: "Bài mới", action: moreList("Bài mới", "/latest") },
                { name: "Nổi bật", action: moreList("Nổi bật", "/promoted") }
            ] },
        { id: "latest", title: "Cập nhật gần đây", subtitle: "Bài mới trên Tinhte", type: "thread_list",
            script: "search.js", input: "/latest", more: moreList("Bài mới", "/latest") }
    ]);
}
