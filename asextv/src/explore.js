load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "精品推荐 · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/category/1/20", more: moreList("Biên tập đề cử", "/category/1/20") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "精品推荐", action: moreList("精品推荐", "/category/1/20") },
            { name: "中文字幕", action: moreList("中文字幕", "/category/1/38") },
            { name: "AI换脸", action: moreList("AI换脸", "/category/1/33") }
        ] });
    sections.push({ id: "shelf0", title: "中文字幕", subtitle: "A-SEX-TV", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/category/1/38", more: moreList("中文字幕", "/category/1/38") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "AI换脸", type: "grid", shape: "movie",
        script: "search.js", input: "/category/1/33", more: moreList("Cập nhật gần đây", "/category/1/33") });
    return Response.success(sections);
}
