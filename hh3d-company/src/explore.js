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
            { name: "Huyền huyễn", action: moreList("Huyền huyễn", "/the-loai/huyen-huyen") },
            { name: "Tiên hiệp", action: moreList("Tiên hiệp", "/the-loai/tien-hiep") }
        ] });
    sections.push({ id: "shelf0", title: "Huyền huyễn", subtitle: "HH3D Company Hoạt Hình", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/the-loai/huyen-huyen", more: moreList("Huyền huyễn", "/the-loai/huyen-huyen") });
    sections.push({ id: "shelf1", title: "Tiên hiệp", subtitle: "HH3D Company Hoạt Hình", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/the-loai/tien-hiep", more: moreList("Tiên hiệp", "/the-loai/tien-hiep") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Trang chủ", type: "grid", shape: "short",
        script: "search.js", input: "/", more: moreList("Cập nhật gần đây", "/") });
    return Response.success(sections);
}
