load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Phim phổ biến · Tuần này tinh tuyển", type: "horizontal_list", shape: "book",
        script: "search.js", input: "58e1a299dca3c3a22fbd8319", more: moreList("Biên tập đề cử", "58e1a299dca3c3a22fbd8319") });
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "Top Titles · Đang được xem nhiều", type: "ranking", shape: "book",
        script: "search.js", input: "6018833064d99100075a1e8a", more: moreList("Bảng xếp hạng", "6018833064d99100075a1e8a") });
    try {
        let j = apiGet("https://service-vod.clusters.pluto.tv", "/v4/vod/categories?offset=0&limit=20");
        let chips = [];
        ((j && j.categories) || []).forEach(function (c) {
            if (c.name && c._id && chips.length < 24)
                chips.push({ name: c.name, action: moreList(c.name, c._id) });
        });
        if (chips.length) sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip", items: chips });
    } catch (error) {}
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Series TV", type: "grid", shape: "book",
        script: "search.js", input: "5b9045a8913fbf798a08b392", more: moreList("Cập nhật gần đây", "5b9045a8913fbf798a08b392") });
    return Response.success(sections);
}
