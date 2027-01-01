load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Films · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "", more: moreList("Biên tập đề cử", "") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Films", action: moreList("Films", "") },
            { name: "Videos", action: moreList("Videos", "video") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Videos", type: "grid", shape: "movie",
        script: "search.js", input: "video", more: moreList("Cập nhật gần đây", "video") });
    return Response.success(sections);
}
