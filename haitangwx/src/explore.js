load('config.js');
// Fanqie-style discover page: editor shelf (real hot listing, inline items),
// ranking only where the site has a real rank route, genre chips and a
// latest grid. All inputs are real site routes parsed by search.js/config.
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    var sections = [];
    var items = [];
    try {
        var r = fetchListing("/paihang/allvisit_{page}.html", 1);
        if (r && r.items) items = r.items.slice(0, 15);
    } catch (error) {}
    if (items.length) {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "排行榜 · Đọc nhiều nhất",
            type: "horizontal_list", shape: "book", items: items,
            more: moreList("Biên tập đề cử", "/paihang/allvisit_{page}.html") });
    } else {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "排行榜 · Đọc nhiều nhất",
            type: "horizontal_list", shape: "book", script: "search.js", input: "/paihang/allvisit_{page}.html",
            more: moreList("Biên tập đề cử", "/paihang/allvisit_{page}.html") });
    }
    sections.push({ id: "ranking", title: "Bảng xếp hạng", subtitle: "海棠文学排行榜 · Tổng lượt đọc",
        type: "ranking", shape: "book", script: "search.js", input: "/paihang/allvisit_{page}.html",
        more: moreList("Bảng xếp hạng", "/paihang/allvisit_{page}.html") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: [
            { name: "校园", action: moreList("校园", "/xiaoyuan_{page}.html") },
            { name: "都市", action: moreList("都市", "/dushi_{page}.html") },
            { name: "古言", action: moreList("古言", "/gudai_{page}.html") },
            { name: "耽美", action: moreList("耽美", "/danmei_{page}.html") },
            { name: "百合", action: moreList("百合", "/baihe_{page}.html") },
            { name: "恐怖", action: moreList("恐怖", "/kongbu_{page}.html") },
            { name: "网游", action: moreList("网游", "/wangyou_{page}.html") },
            { name: "其他", action: moreList("其他", "/qita_{page}.html") },
            { name: "罗曼史", action: moreList("罗曼史", "/luoman_{page}.html") },
            { name: "同人小说", action: moreList("同人小说", "/tongren_{page}.html") },
            { name: "奇幻玄幻", action: moreList("奇幻玄幻", "/qihuan_{page}.html") },
            { name: "完本小说", action: moreList("完本小说", "/wanben_{page}.html") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "最近更新 · Chương mới nhất",
        type: "grid", shape: "book", script: "search.js", input: "/paihang/lastupdate_{page}.html",
        more: moreList("Cập nhật gần đây", "/paihang/lastupdate_{page}.html") });
    return Response.success(sections);
}
