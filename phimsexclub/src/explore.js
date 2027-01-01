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
        script: "search.js", input: "/phim-sex-vietsub/", more: moreList("Biên tập đề cử", "/phim-sex-vietsub/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Vietsub", action: moreList("Vietsub", "/phim-sex-vietsub/") },
            { name: "Việt Nam", action: moreList("Việt Nam", "/phim-sex-viet-nam/") },
            { name: "Nhật Bản", action: moreList("Nhật Bản", "/phim-sex-nhat-ban/") },
            { name: "Trung Quốc", action: moreList("Trung Quốc", "/phim-sex-trung-quoc/") },
            { name: "Châu Âu", action: moreList("Châu Âu", "/phim-sex-chau-au/") }
        ] });
    sections.push({ id: "shelf0", title: "Việt Nam", subtitle: "PhimSexClub Vietsub", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/phim-sex-viet-nam/", more: moreList("Việt Nam", "/phim-sex-viet-nam/") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Mới nhất · Mới lên sóng", type: "grid", shape: "movie",
        script: "search.js", input: "/", more: moreList("Cập nhật gần đây", "/") });
    return Response.success(sections);
}
