load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "短剧 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/index.php/vod/type/id/25/page/{page}.html", more: moreList("Biên tập đề cử", "/index.php/vod/type/id/25/page/{page}.html") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "短剧", action: moreList("短剧", "/index.php/vod/type/id/25/page/{page}.html") },
            { name: "电影", action: moreList("电影", "/index.php/vod/type/id/20/page/{page}.html") },
            { name: "动漫", action: moreList("动漫", "/index.php/vod/type/id/23/page/{page}.html") }
        ] });
    sections.push({ id: "shelf0", title: "电影", subtitle: "楚门影视", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/index.php/vod/type/id/20/page/{page}.html", more: moreList("电影", "/index.php/vod/type/id/20/page/{page}.html") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "动漫", type: "grid", shape: "short",
        script: "search.js", input: "/index.php/vod/type/id/23/page/{page}.html", more: moreList("Cập nhật gần đây", "/index.php/vod/type/id/23/page/{page}.html") });
    return Response.success(sections);
}
