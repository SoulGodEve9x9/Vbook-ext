load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Trang chủ · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/", more: moreList("Biên tập đề cử", "/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Hành động", action: moreList("Hành động", "/hanh-dong/") },
            { name: "Huyền huyễn", action: moreList("Huyền huyễn", "/huyen-huyen/") },
            { name: "Kiếm hiệp", action: moreList("Kiếm hiệp", "/kiem-hiep/") }
        ] });
    sections.push({ id: "shelf0", title: "Hành động", subtitle: "HH3D Top Hoạt Hình", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/hanh-dong/", more: moreList("Hành động", "/hanh-dong/") });
    sections.push({ id: "shelf1", title: "Huyền huyễn", subtitle: "HH3D Top Hoạt Hình", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/huyen-huyen/", more: moreList("Huyền huyễn", "/huyen-huyen/") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Phim bộ", type: "grid", shape: "short",
        script: "search.js", input: "/phim-bo/", more: moreList("Cập nhật gần đây", "/phim-bo/") });
    return Response.success(sections);
}
