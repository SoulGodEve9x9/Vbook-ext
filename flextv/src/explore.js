load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "All · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/dramas/all-dramas", more: moreList("Biên tập đề cử", "/dramas/all-dramas") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Trending · Đang được xem nhiều", type: "ranking", shape: "short",
        script: "search.js", input: "/drama/trending-now-10603", more: moreList("Bảng xếp hạng", "/drama/trending-now-10603") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Trending", action: moreList("Trending", "/drama/trending-now-10603") },
            { name: "New", action: moreList("New", "/drama/new-release-10602") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "New · Mới lên sóng", type: "grid", shape: "short",
        script: "search.js", input: "/drama/new-release-10602", more: moreList("Cập nhật gần đây", "/drama/new-release-10602") });
    return Response.success(sections);
}
