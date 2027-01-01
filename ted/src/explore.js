load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Talks · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/talks?page={page}", more: moreList("Biên tập đề cử", "/talks?page={page}") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Talks", action: moreList("Talks", "/talks?page={page}") },
            { name: "Newest", action: moreList("Newest", "/talks?sort=newest") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Newest · Mới lên sóng", type: "grid", shape: "movie",
        script: "search.js", input: "/talks?sort=newest", more: moreList("Cập nhật gần đây", "/talks?sort=newest") });
    return Response.success(sections);
}
