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
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Bảng xếp hạng · Đang được xem nhiều", type: "ranking", shape: "short",
        script: "search.js", input: "/bang-xep-hang.html", more: moreList("Bảng xếp hạng", "/bang-xep-hang.html") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Hành động", action: moreList("Hành động", "/the-loai/hanh-dong.html") },
            { name: "Phiêu lưu", action: moreList("Phiêu lưu", "/the-loai/phieu-luu.html") }
        ] });
    sections.push({ id: "shelf0", title: "Hành động", subtitle: "Anime TV Việt", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/the-loai/hanh-dong.html", more: moreList("Hành động", "/the-loai/hanh-dong.html") });
    sections.push({ id: "shelf1", title: "Phiêu lưu", subtitle: "Anime TV Việt", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/the-loai/phieu-luu.html", more: moreList("Phiêu lưu", "/the-loai/phieu-luu.html") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Trang chủ", type: "grid", shape: "short",
        script: "search.js", input: "/", more: moreList("Cập nhật gần đây", "/") });
    return Response.success(sections);
}
