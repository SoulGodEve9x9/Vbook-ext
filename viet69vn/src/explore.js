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
        script: "search.js", input: "/phim-sex-danh-muc/phim-sex-vietsub", more: moreList("Biên tập đề cử", "/phim-sex-danh-muc/phim-sex-vietsub") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Hot · Đang được xem nhiều", type: "ranking", shape: "movie",
        script: "search.js", input: "/phim-sex-hot", more: moreList("Bảng xếp hạng", "/phim-sex-hot") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Vietsub", action: moreList("Vietsub", "/phim-sex-danh-muc/phim-sex-vietsub") },
            { name: "Việt Nam", action: moreList("Việt Nam", "/phim-sex-danh-muc/phim-sex-viet-nam") },
            { name: "Trung Quốc", action: moreList("Trung Quốc", "/phim-sex-danh-muc/phim-sex-trung-quoc") },
            { name: "Hentai", action: moreList("Hentai", "/phim-sex-danh-muc/hentai-sex") }
        ] });
    sections.push({ id: "shelf0", title: "Việt Nam", subtitle: "Viet69VN Phim Vietsub", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/phim-sex-danh-muc/phim-sex-viet-nam", more: moreList("Việt Nam", "/phim-sex-danh-muc/phim-sex-viet-nam") });
    sections.push({ id: "shelf1", title: "Trung Quốc", subtitle: "Viet69VN Phim Vietsub", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/phim-sex-danh-muc/phim-sex-trung-quoc", more: moreList("Trung Quốc", "/phim-sex-danh-muc/phim-sex-trung-quoc") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Mới nhất · Mới lên sóng", type: "grid", shape: "movie",
        script: "search.js", input: "/phim-sex-moi", more: moreList("Cập nhật gần đây", "/phim-sex-moi") });
    return Response.success(sections);
}
