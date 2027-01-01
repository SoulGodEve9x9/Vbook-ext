load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Talk · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "cat:talk", more: moreList("Biên tập đề cử", "cat:talk") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Live phổ biến · Đang được xem nhiều", type: "ranking", shape: "movie",
        script: "search.js", input: "lives", more: moreList("Bảng xếp hạng", "lives") });
    try {
        let c = apiGet("/service/v1/categories/live?size=20");
        let chips = [];
        ((c && c.data) || []).forEach(function (v) {
            if (v.categoryId && chips.length < 24)
                chips.push({ name: v.categoryValue || v.categoryId, action: moreList(v.categoryValue || v.categoryId, "cat:" + v.categoryId) });
        });
        if (chips.length) sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip", items: chips });
    } catch (error) {}
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Talk", type: "grid", shape: "movie",
        script: "search.js", input: "cat:talk", more: moreList("Cập nhật gần đây", "cat:talk") });
    return Response.success(sections);
}
