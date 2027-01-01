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
            { name: "Hành động", action: moreList("Hành động", "/the-loai/phim-hanh-dong") },
            { name: "Tình cảm", action: moreList("Tình cảm", "/the-loai/phim-tinh-cam") },
            { name: "Hoạt hình", action: moreList("Hoạt hình", "/the-loai/phim-hoat-hinh") }
        ] });
    sections.push({ id: "shelf0", title: "Phim bộ", subtitle: "Bilu TV", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/phim-bo", more: moreList("Phim bộ", "/phim-bo") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Phim lẻ", type: "grid", shape: "short",
        script: "search.js", input: "/phim-le", more: moreList("Cập nhật gần đây", "/phim-le") });
    return Response.success(sections);
}
