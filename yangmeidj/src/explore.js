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
        script: "search.js", input: "/category/yuandou/", more: moreList("Biên tập đề cử", "/category/yuandou/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "成人短剧", action: moreList("成人短剧", "/category/yuandou/") },
            { name: "成人漫剧", action: moreList("成人漫剧", "/category/ai/") },
            { name: "真人短剧", action: moreList("真人短剧", "/category/real/") },
            { name: "魔改短剧", action: moreList("魔改短剧", "/category/mgdj/") }
        ] });
    sections.push({ id: "shelf0", title: "成人漫剧", subtitle: "土豆短剧", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/category/ai/", more: moreList("成人漫剧", "/category/ai/") });
    sections.push({ id: "shelf1", title: "真人短剧", subtitle: "土豆短剧", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/category/real/", more: moreList("真人短剧", "/category/real/") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "魔改短剧", type: "grid", shape: "short",
        script: "search.js", input: "/category/mgdj/", more: moreList("Cập nhật gần đây", "/category/mgdj/") });
    return Response.success(sections);
}
