load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Mới nhất · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "-publishedAt", more: moreList("Biên tập đề cử", "-publishedAt") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Xem nhiều · Đang được xem nhiều", type: "ranking", shape: "movie",
        script: "search.js", input: "-views", more: moreList("Bảng xếp hạng", "-views") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Mới nhất", action: moreList("Mới nhất", "-publishedAt") },
            { name: "Xem nhiều", action: moreList("Xem nhiều", "-views") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Mới nhất · Mới lên sóng", type: "grid", shape: "movie",
        script: "search.js", input: "-publishedAt", more: moreList("Cập nhật gần đây", "-publishedAt") });
    return Response.success(sections);
}
