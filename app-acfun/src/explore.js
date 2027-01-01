load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "动画 · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "1", more: moreList("Biên tập đề cử", "1") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Bảng xếp hạng · Đang được xem nhiều", type: "ranking", shape: "movie",
        script: "search.js", input: "0", more: moreList("Bảng xếp hạng", "0") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Tổng hợp", action: moreList("Tổng hợp", "0") },
            { name: "动画", action: moreList("动画", "1") },
            { name: "生活", action: moreList("生活", "86") },
            { name: "虚拟偶像", action: moreList("虚拟偶像", "207") }
        ] });
    sections.push({ id: "shelf0", title: "生活", subtitle: "[APP] AcFun Video", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "86", more: moreList("生活", "86") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "虚拟偶像", type: "grid", shape: "movie",
        script: "search.js", input: "207", more: moreList("Cập nhật gần đây", "207") });
    return Response.success(sections);
}
