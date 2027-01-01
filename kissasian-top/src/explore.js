load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Home · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/", more: moreList("Biên tập đề cử", "/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "K-Drama", action: moreList("K-Drama", "/?tab=kdrama") },
            { name: "Movie", action: moreList("Movie", "/?tab=movie") }
        ] });
    sections.push({ id: "shelf0", title: "K-Drama", subtitle: "KissAsian Top", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/?tab=kdrama", more: moreList("K-Drama", "/?tab=kdrama") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "C-Drama", type: "grid", shape: "short",
        script: "search.js", input: "/?tab=cdrama", more: moreList("Cập nhật gần đây", "/?tab=cdrama") });
    return Response.success(sections);
}
