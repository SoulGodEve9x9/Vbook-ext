load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Xem nhiều · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "effective_amount", more: moreList("Biên tập đề cử", "effective_amount") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Thịnh hành · Đang được xem nhiều", type: "ranking", shape: "movie",
        script: "search.js", input: "trending_mixed", more: moreList("Bảng xếp hạng", "trending_mixed") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Thịnh hành", action: moreList("Thịnh hành", "trending_mixed") },
            { name: "Mới nhất", action: moreList("Mới nhất", "release_time") },
            { name: "Xem nhiều", action: moreList("Xem nhiều", "effective_amount") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Mới nhất · Mới lên sóng", type: "grid", shape: "movie",
        script: "search.js", input: "release_time", more: moreList("Cập nhật gần đây", "release_time") });
    return Response.success(sections);
}
