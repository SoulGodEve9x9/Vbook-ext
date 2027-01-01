load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "AI短剧 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/ai/", more: moreList("Biên tập đề cử", "/ai/") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "排行榜 · Đang được xem nhiều", type: "ranking", shape: "short",
        script: "search.js", input: "/rank/drama/", more: moreList("Bảng xếp hạng", "/rank/drama/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "AI短剧", action: moreList("AI短剧", "/ai/") },
            { name: "排行榜", action: moreList("排行榜", "/rank/drama/") },
            { name: "原创", action: moreList("原创", "/original/") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "原创", type: "grid", shape: "short",
        script: "search.js", input: "/original/", more: moreList("Cập nhật gần đây", "/original/") });
    return Response.success(sections);
}
