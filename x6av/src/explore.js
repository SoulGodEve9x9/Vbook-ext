load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Trang chủ · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/", more: moreList("Biên tập đề cử", "/") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "热门 · Đang được xem nhiều", type: "ranking", shape: "movie",
        script: "search.js", input: "/popular/", more: moreList("Bảng xếp hạng", "/popular/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Mới nhất", action: moreList("Mới nhất", "/latest/") },
            { name: "热门", action: moreList("热门", "/popular/") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Mới nhất · Mới lên sóng", type: "grid", shape: "movie",
        script: "search.js", input: "/latest/", more: moreList("Cập nhật gần đây", "/latest/") });
    return Response.success(sections);
}
