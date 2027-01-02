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
        var r = fetchListing("/search?max-results=20", 1);
        if (r && r.items) items = r.items.slice(0, 15);
    } catch (error) {}
    if (items.length) {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Xbookcn tuyển chọn",
            type: "horizontal_list", shape: "book", items: items,
            more: moreList("Biên tập đề cử", "/search?max-results=20") });
    } else {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Xbookcn tuyển chọn",
            type: "horizontal_list", shape: "book", script: "search.js", input: "/search?max-results=20",
            more: moreList("Biên tập đề cử", "/search?max-results=20") });
    }
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: [
            { name: "少年阿宾", action: moreList("少年阿宾", "/search/label/%E5%B0%91%E5%B9%B4%E9%98%BF%E5%AE%BE?max-results=20") },
            { name: "姐夫的荣耀", action: moreList("姐夫的荣耀", "/search/label/%E5%A7%90%E5%A4%AB%E7%9A%84%E8%8D%A3%E8%80%80?max-results=20") },
            { name: "朱颜血", action: moreList("朱颜血", "/search/label/%E6%9C%B1%E9%A2%9C%E8%A1%80?max-results=20") },
            { name: "锁情咒", action: moreList("锁情咒", "/search/label/%E9%94%81%E6%83%85%E5%92%92?max-results=20") },
            { name: "都市偷香贼", action: moreList("都市偷香贼", "/search/label/%E9%83%BD%E5%B8%82%E5%81%B7%E9%A6%99%E8%B4%BC?max-results=20") },
            { name: "小村春色", action: moreList("小村春色", "/search/label/%E5%B0%8F%E6%9D%91%E6%98%A5%E8%89%B2?max-results=20") },
            { name: "小镇情欲", action: moreList("小镇情欲", "/search/label/%E5%B0%8F%E9%95%87%E6%83%85%E6%AC%B2?max-results=20") },
            { name: "梦中女孩", action: moreList("梦中女孩", "/search/label/%E6%A2%A6%E4%B8%AD%E5%A5%B3%E5%AD%A9?max-results=20") },
            { name: "白领丽人", action: moreList("白领丽人", "/search/label/%E7%99%BD%E9%A2%86%E4%B8%BD%E4%BA%BA?max-results=20") },
            { name: "绝色肉欲", action: moreList("绝色肉欲", "/search/label/%E7%BB%9D%E8%89%B2%E8%82%89%E6%AC%B2?max-results=20") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Bài mới nhất trên Xbookcn",
        type: "grid", shape: "book", script: "search.js", input: "/search?max-results=20",
        more: moreList("Cập nhật gần đây", "/search?max-results=20") });
    return Response.success(sections);
}
