load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Vietsub · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/genre/phim-sex-vietsub", more: moreList("Biên tập đề cử", "/genre/phim-sex-vietsub") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Thịnh hành · Đang được xem nhiều", type: "ranking", shape: "movie",
        script: "search.js", input: "/trending", more: moreList("Bảng xếp hạng", "/trending") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Vietsub", action: moreList("Vietsub", "/genre/phim-sex-vietsub") },
            { name: "Việt Nam", action: moreList("Việt Nam", "/genre/viet-nam") },
            { name: "Trung Quốc", action: moreList("Trung Quốc", "/genre/trung-quoc") },
            { name: "Hàn Quốc", action: moreList("Hàn Quốc", "/genre/han-quoc") },
            { name: "Châu Âu", action: moreList("Châu Âu", "/genre/chau-au") }
        ] });
    sections.push({ id: "shelf0", title: "Việt Nam", subtitle: "Phim18VN Vietsub", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/genre/viet-nam", more: moreList("Việt Nam", "/genre/viet-nam") });
    sections.push({ id: "shelf1", title: "Trung Quốc", subtitle: "Phim18VN Vietsub", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/genre/trung-quoc", more: moreList("Trung Quốc", "/genre/trung-quoc") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Mới nhất · Mới lên sóng", type: "grid", shape: "movie",
        script: "search.js", input: "/video", more: moreList("Cập nhật gần đây", "/video") });
    return Response.success(sections);
}
