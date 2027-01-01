load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "成人短剧 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/category/swdj/", more: moreList("Biên tập đề cử", "/category/swdj/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "成人短剧", action: moreList("成人短剧", "/category/swdj/") },
            { name: "每日大赛", action: moreList("每日大赛", "/category/mrds/") },
            { name: "今日看料", action: moreList("今日看料", "/category/24hcg/") }
        ] });
    sections.push({ id: "shelf0", title: "今日看料", subtitle: "黑料不打烊", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/category/24hcg/", more: moreList("今日看料", "/category/24hcg/") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "每日大赛 · Mới lên sóng", type: "grid", shape: "short",
        script: "search.js", input: "/category/mrds/", more: moreList("Cập nhật gần đây", "/category/mrds/") });
    return Response.success(sections);
}
