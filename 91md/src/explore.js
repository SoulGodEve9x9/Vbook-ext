load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "麻豆视频 · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/index.php/vod/type/id/1.html", more: moreList("Biên tập đề cử", "/index.php/vod/type/id/1.html") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "麻豆视频", action: moreList("麻豆视频", "/index.php/vod/type/id/1.html") },
            { name: "91视频", action: moreList("91视频", "/index.php/vod/type/id/25.html") },
            { name: "蜜桃传媒", action: moreList("蜜桃传媒", "/index.php/vod/type/id/4.html") },
            { name: "天美传媒", action: moreList("天美传媒", "/index.php/vod/type/id/3.html") },
            { name: "糖心Vlog", action: moreList("糖心Vlog", "/index.php/vod/type/id/27.html") }
        ] });
    sections.push({ id: "shelf0", title: "91视频", subtitle: "91麻豆", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/index.php/vod/type/id/25.html", more: moreList("91视频", "/index.php/vod/type/id/25.html") });
    sections.push({ id: "shelf1", title: "蜜桃传媒", subtitle: "91麻豆", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/index.php/vod/type/id/4.html", more: moreList("蜜桃传媒", "/index.php/vod/type/id/4.html") });
    sections.push({ id: "shelf2", title: "天美传媒", subtitle: "91麻豆", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/index.php/vod/type/id/3.html", more: moreList("天美传媒", "/index.php/vod/type/id/3.html") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "糖心Vlog", type: "grid", shape: "movie",
        script: "search.js", input: "/index.php/vod/type/id/27.html", more: moreList("Cập nhật gần đây", "/index.php/vod/type/id/27.html") });
    return Response.success(sections);
}
