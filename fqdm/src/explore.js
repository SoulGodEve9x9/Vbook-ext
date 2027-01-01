load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "动漫 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/index.php/vod/type/id/4.html", more: moreList("Biên tập đề cử", "/index.php/vod/type/id/4.html") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "动漫", action: moreList("动漫", "/index.php/vod/type/id/4.html") },
            { name: "电视剧", action: moreList("电视剧", "/index.php/vod/type/id/2.html") },
            { name: "电影", action: moreList("电影", "/index.php/vod/type/id/1.html") }
        ] });
    sections.push({ id: "shelf0", title: "电视剧", subtitle: "番茄动漫", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/index.php/vod/type/id/2.html", more: moreList("电视剧", "/index.php/vod/type/id/2.html") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "电影", type: "grid", shape: "short",
        script: "search.js", input: "/index.php/vod/type/id/1.html", more: moreList("Cập nhật gần đây", "/index.php/vod/type/id/1.html") });
    return Response.success(sections);
}
