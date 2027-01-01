load('config.js');
function execute(query, page) {
    let r = searchItems(query || "", page || "1");
    if (!r.items.length) return Response.error("Không tìm thấy bài");
    return Response.success(r.items, r.next);
}
