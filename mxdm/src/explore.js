load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "首页 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/", more: moreList("Biên tập đề cử", "/") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "动漫", type: "grid", shape: "short",
        script: "search.js", input: "/index.php/vod/type/id/1/page/{page}.html", more: moreList("Cập nhật gần đây", "/index.php/vod/type/id/1/page/{page}.html") });
    return Response.success(sections);
}
