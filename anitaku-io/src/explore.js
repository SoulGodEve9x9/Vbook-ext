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
            { name: "Action", action: moreList("Action", "/genres/action/") },
            { name: "Drama", action: moreList("Drama", "/genres/drama/") }
        ] });
    sections.push({ id: "shelf0", title: "Action", subtitle: "Anitaku Anime", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/genres/action/", more: moreList("Action", "/genres/action/") });
    sections.push({ id: "shelf1", title: "Drama", subtitle: "Anitaku Anime", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/genres/drama/", more: moreList("Drama", "/genres/drama/") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Series", type: "grid", shape: "short",
        script: "search.js", input: "/series/", more: moreList("Cập nhật gần đây", "/series/") });
    return Response.success(sections);
}
