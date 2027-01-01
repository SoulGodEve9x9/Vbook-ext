load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "麻豆传媒 · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/category/2.html", more: moreList("Biên tập đề cử", "/category/2.html") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Mới nhất", action: moreList("Mới nhất", "/new.html") },
            { name: "麻豆传媒", action: moreList("麻豆传媒", "/category/2.html") },
            { name: "中文字幕", action: moreList("中文字幕", "/category/6.html") },
            { name: "国产自拍", action: moreList("国产自拍", "/category/10.html") }
        ] });
    sections.push({ id: "shelf0", title: "中文字幕", subtitle: "qinav", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/category/6.html", more: moreList("中文字幕", "/category/6.html") });
    sections.push({ id: "shelf1", title: "国产自拍", subtitle: "qinav", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/category/10.html", more: moreList("国产自拍", "/category/10.html") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Mới nhất · Mới lên sóng", type: "grid", shape: "movie",
        script: "search.js", input: "/new.html", more: moreList("Cập nhật gần đây", "/new.html") });
    return Response.success(sections);
}
