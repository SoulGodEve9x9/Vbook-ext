load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Bangumi · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "pgc:1", more: moreList("Biên tập đề cử", "pgc:1") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Phổ biến · Đang được xem nhiều", type: "ranking", shape: "movie",
        script: "search.js", input: "popular", more: moreList("Bảng xếp hạng", "popular") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Bangumi", action: moreList("Bangumi", "pgc:1") },
            { name: "Quốc sáng", action: moreList("Quốc sáng", "pgc:4") },
            { name: "Điện ảnh", action: moreList("Điện ảnh", "pgc:2") },
            { name: "Truyền hình", action: moreList("Truyền hình", "pgc:5") },
            { name: "Tài liệu", action: moreList("Tài liệu", "pgc:3") },
            { name: "综艺", action: moreList("综艺", "pgc:7") }
        ] });
    sections.push({ id: "shelf0", title: "Quốc sáng", subtitle: "[APP] Bilibili Video", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "pgc:4", more: moreList("Quốc sáng", "pgc:4") });
    sections.push({ id: "shelf1", title: "Điện ảnh", subtitle: "[APP] Bilibili Video", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "pgc:2", more: moreList("Điện ảnh", "pgc:2") });
    sections.push({ id: "shelf2", title: "Truyền hình", subtitle: "[APP] Bilibili Video", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "pgc:5", more: moreList("Truyền hình", "pgc:5") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Tài liệu", type: "grid", shape: "movie",
        script: "search.js", input: "pgc:3", more: moreList("Cập nhật gần đây", "pgc:3") });
    return Response.success(sections);
}
