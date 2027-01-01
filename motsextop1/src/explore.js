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
        script: "search.js", input: "/the-loai/vietsub", more: moreList("Biên tập đề cử", "/the-loai/vietsub") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "Vietsub", action: moreList("Vietsub", "/the-loai/vietsub") },
            { name: "Việt Nam", action: moreList("Việt Nam", "/the-loai/viet-nam") },
            { name: "Nhật Bản", action: moreList("Nhật Bản", "/the-loai/nhat-ban") },
            { name: "Trung Quốc", action: moreList("Trung Quốc", "/the-loai/trung-quoc") },
            { name: "Âu Mỹ", action: moreList("Âu Mỹ", "/the-loai/au-my") }
        ] });
    sections.push({ id: "shelf0", title: "Việt Nam", subtitle: "SexTop1 Phim Vietsub", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/the-loai/viet-nam", more: moreList("Việt Nam", "/the-loai/viet-nam") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Mới nhất · Mới lên sóng", type: "grid", shape: "movie",
        script: "search.js", input: "/", more: moreList("Cập nhật gần đây", "/") });
    return Response.success(sections);
}
