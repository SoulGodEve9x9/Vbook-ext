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
            { name: "Phim bộ", action: moreList("Phim bộ", "/danh-sach/phim-bo") },
            { name: "Phim lẻ", action: moreList("Phim lẻ", "/danh-sach/phim-le") }
        ] });
    sections.push({ id: "shelf0", title: "Phim bộ", subtitle: "MotPhim Video", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/danh-sach/phim-bo", more: moreList("Phim bộ", "/danh-sach/phim-bo") });
    sections.push({ id: "shelf1", title: "Phim lẻ", subtitle: "MotPhim Video", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/danh-sach/phim-le", more: moreList("Phim lẻ", "/danh-sach/phim-le") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Trang chủ", type: "grid", shape: "short",
        script: "search.js", input: "/", more: moreList("Cập nhật gần đây", "/") });
    return Response.success(sections);
}
