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
        script: "search.js", input: "/main/tag?lineup=create_time", more: moreList("Biên tập đề cử", "/main/tag?lineup=create_time") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Xem nhiều · Đang được xem nhiều", type: "ranking", shape: "movie",
        script: "search.js", input: "/main/tag?lineup=recent_views", more: moreList("Bảng xếp hạng", "/main/tag?lineup=recent_views") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Mới nhất", action: moreList("Mới nhất", "/main/tag?lineup=create_time") },
            { name: "Xem nhiều", action: moreList("Xem nhiều", "/main/tag?lineup=recent_views") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Mới nhất · Mới lên sóng", type: "grid", shape: "movie",
        script: "search.js", input: "/main/tag?lineup=create_time", more: moreList("Cập nhật gần đây", "/main/tag?lineup=create_time") });
    return Response.success(sections);
}
