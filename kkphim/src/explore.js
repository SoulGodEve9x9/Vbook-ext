load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Phim bộ · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "danh-sach/phim-bo", more: moreList("Biên tập đề cử", "danh-sach/phim-bo") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Hành động", action: moreList("Hành động", "the-loai/hanh-dong") },
            { name: "Tình cảm", action: moreList("Tình cảm", "the-loai/tinh-cam") },
            { name: "Kinh dị", action: moreList("Kinh dị", "the-loai/kinh-di") }
        ] });
    sections.push({ id: "shelf0", title: "Phim lẻ", subtitle: "KK Phim", type: "horizontal_list", shape: "short",
        script: "search.js", input: "danh-sach/phim-le", more: moreList("Phim lẻ", "danh-sach/phim-le") });
    sections.push({ id: "shelf1", title: "Hoạt hình", subtitle: "KK Phim", type: "horizontal_list", shape: "short",
        script: "search.js", input: "danh-sach/hoat-hinh", more: moreList("Hoạt hình", "danh-sach/hoat-hinh") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Phim mới · Mới lên sóng", type: "grid", shape: "short",
        script: "search.js", input: "danh-sach/phim-moi", more: moreList("Cập nhật gần đây", "danh-sach/phim-moi") });
    return Response.success(sections);
}
