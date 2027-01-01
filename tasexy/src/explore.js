load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "日本精品 · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/category/37.html", more: moreList("Biên tập đề cử", "/category/37.html") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "国产", action: moreList("国产", "/category/22.html") },
            { name: "中文字幕", action: moreList("中文字幕", "/category/26.html") },
            { name: "日本精品", action: moreList("日本精品", "/category/37.html") }
        ] });
    sections.push({ id: "shelf0", title: "国产", subtitle: "Tasexy", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/category/22.html", more: moreList("国产", "/category/22.html") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "中文字幕", type: "grid", shape: "movie",
        script: "search.js", input: "/category/26.html", more: moreList("Cập nhật gần đây", "/category/26.html") });
    return Response.success(sections);
}
