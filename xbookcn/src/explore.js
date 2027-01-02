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
        var r = fetchListing("/search/label/%E7%B2%BE%E9%80%89%E4%BD%9C%E5%93%81?max-results=20", 1);
        if (r && r.items) items = r.items.slice(0, 15);
    } catch (error) {}
    if (items.length) {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Xbookcn tuyển chọn",
            type: "horizontal_list", shape: "book", items: items,
            more: moreList("Biên tập đề cử", "/search/label/%E7%B2%BE%E9%80%89%E4%BD%9C%E5%93%81?max-results=20") });
    } else {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Xbookcn tuyển chọn",
            type: "horizontal_list", shape: "book", script: "search.js", input: "/search/label/%E7%B2%BE%E9%80%89%E4%BD%9C%E5%93%81?max-results=20",
            more: moreList("Biên tập đề cử", "/search/label/%E7%B2%BE%E9%80%89%E4%BD%9C%E5%93%81?max-results=20") });
    }
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: [
            { name: "精选作品", action: moreList("精选作品", "/search/label/%E7%B2%BE%E9%80%89%E4%BD%9C%E5%93%81?max-results=20") },
            { name: "现代情色", action: moreList("现代情色", "/search/label/%E7%8E%B0%E4%BB%A3%E6%83%85%E8%89%B2?max-results=20") },
            { name: "日本情色", action: moreList("日本情色", "/search/label/%E6%97%A5%E6%9C%AC%E6%83%85%E8%89%B2?max-results=20") },
            { name: "西洋情色", action: moreList("西洋情色", "/search/label/%E8%A5%BF%E6%B4%8B%E6%83%85%E8%89%B2?max-results=20") },
            { name: "武侠情色", action: moreList("武侠情色", "/search/label/%E6%AD%A6%E4%BE%A0%E6%83%85%E8%89%B2?max-results=20") },
            { name: "奇幻科幻", action: moreList("奇幻科幻", "/search/label/%E5%A5%87%E5%B9%BB%E7%A7%91%E5%B9%BB?max-results=20") },
            { name: "都市生活", action: moreList("都市生活", "/search/label/%E9%83%BD%E5%B8%82%E7%94%9F%E6%B4%BB?max-results=20") },
            { name: "古典情色", action: moreList("古典情色", "/search/label/%E5%8F%A4%E5%85%B8%E6%83%85%E8%89%B2?max-results=20") },
            { name: "历史情色", action: moreList("历史情色", "/search/label/%E5%8E%86%E5%8F%B2%E6%83%85%E8%89%B2?max-results=20") },
            { name: "教师学生", action: moreList("教师学生", "/search/label/%E6%95%99%E5%B8%88%E5%AD%A6%E7%94%9F?max-results=20") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Bài mới nhất trên Xbookcn",
        type: "grid", shape: "book", script: "search.js", input: "/search?max-results=20",
        more: moreList("Cập nhật gần đây", "/search?max-results=20") });
    return Response.success(sections);
}
