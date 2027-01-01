load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Animate · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "animate", more: moreList("Biên tập đề cử", "animate") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Latest · Mới lên sóng", type: "grid", shape: "short",
        script: "search.js", input: "last", more: moreList("Cập nhật gần đây", "last") });
    return Response.success(sections);
}
