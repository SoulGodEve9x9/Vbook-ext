load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "有码 · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/cn/censored", more: moreList("Biên tập đề cử", "/cn/censored") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "热门 · Đang được xem nhiều", type: "ranking", shape: "movie",
        script: "search.js", input: "/cn/hot", more: moreList("Bảng xếp hạng", "/cn/hot") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Mới", action: moreList("Mới", "/cn/new") },
            { name: "热门", action: moreList("热门", "/cn/hot") },
            { name: "有码", action: moreList("有码", "/cn/censored") },
            { name: "无码", action: moreList("无码", "/cn/uncensored") }
        ] });
    sections.push({ id: "shelf0", title: "无码", subtitle: "123AV", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/cn/uncensored", more: moreList("无码", "/cn/uncensored") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Mới · Mới lên sóng", type: "grid", shape: "movie",
        script: "search.js", input: "/cn/new", more: moreList("Cập nhật gần đây", "/cn/new") });
    return Response.success(sections);
}
