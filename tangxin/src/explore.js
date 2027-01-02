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
        var r = fetchListing("/featured/{page1}/", 1);
        if (r && r.items) items = r.items.slice(0, 15);
    } catch (error) {}
    if (items.length) {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "精选推荐 · Đường Tâm tuyển chọn",
            type: "horizontal_list", shape: "movie", items: items,
            more: moreList("Biên tập đề cử", "/featured/{page1}/") });
    } else {
        sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "精选推荐 · Đường Tâm tuyển chọn",
            type: "horizontal_list", shape: "movie", script: "search.js", input: "/featured/{page1}/",
            more: moreList("Biên tập đề cử", "/featured/{page1}/") });
    }
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn", type: "chip",
        items: [
            { name: "原创", action: moreList("原创", "/tag/%E5%8E%9F%E5%88%9B/{page1}/") },
            { name: "丝袜", action: moreList("丝袜", "/tag/%E4%B8%9D%E8%A2%9C/{page1}/") },
            { name: "巨乳", action: moreList("巨乳", "/tag/%E5%B7%A8%E4%B9%B3/{page1}/") },
            { name: "后入", action: moreList("后入", "/tag/%E5%90%8E%E5%85%A5/{page1}/") },
            { name: "自慰", action: moreList("自慰", "/tag/%E8%87%AA%E6%85%B0/{page1}/") },
            { name: "高潮", action: moreList("高潮", "/tag/%E9%AB%98%E6%BD%AE/{page1}/") },
            { name: "口交", action: moreList("口交", "/tag/%E5%8F%A3%E4%BA%A4/{page1}/") },
            { name: "反差", action: moreList("反差", "/tag/%E5%8F%8D%E5%B7%AE/{page1}/") },
            { name: "高清无码", action: moreList("高清无码", "/tag/%E9%AB%98%E6%B8%85%E6%97%A0%E7%A0%81/{page1}/") },
            { name: "调教", action: moreList("调教", "/tag/%E8%B0%83%E6%95%99/{page1}/") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "Video mới trên trang chủ Đường Tâm Vlog",
        type: "grid", shape: "movie", script: "search.js", input: "/",
        more: moreList("Cập nhật gần đây", "/") });
    return Response.success(sections);
}
