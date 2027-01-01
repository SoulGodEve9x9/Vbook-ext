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
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Most popular · Đang được xem nhiều", type: "ranking", shape: "short",
        script: "search.js", input: "/most-popular-drama/", more: moreList("Bảng xếp hạng", "/most-popular-drama/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Drama", action: moreList("Drama", "/genre/drama/") },
            { name: "Romance", action: moreList("Romance", "/genre/romance/") }
        ] });
    sections.push({ id: "shelf0", title: "Drama", subtitle: "Dramacool OR.AT", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/genre/drama/", more: moreList("Drama", "/genre/drama/") });
    sections.push({ id: "shelf1", title: "Romance", subtitle: "Dramacool OR.AT", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/genre/romance/", more: moreList("Romance", "/genre/romance/") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Drama list", type: "grid", shape: "short",
        script: "search.js", input: "/drama-list/", more: moreList("Cập nhật gần đây", "/drama-list/") });
    return Response.success(sections);
}
