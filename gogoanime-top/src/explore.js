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
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Popular · Đang được xem nhiều", type: "ranking", shape: "short",
        script: "search.js", input: "/popular/", more: moreList("Bảng xếp hạng", "/popular/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Action", action: moreList("Action", "/genres/action/") },
            { name: "Adventure", action: moreList("Adventure", "/genres/adventure/") }
        ] });
    sections.push({ id: "shelf0", title: "Action", subtitle: "Gogoanime Top", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/genres/action/", more: moreList("Action", "/genres/action/") });
    sections.push({ id: "shelf1", title: "Adventure", subtitle: "Gogoanime Top", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/genres/adventure/", more: moreList("Adventure", "/genres/adventure/") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Anime list", type: "grid", shape: "short",
        script: "search.js", input: "/anime-list/", more: moreList("Cập nhật gần đây", "/anime-list/") });
    return Response.success(sections);
}
