load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "电视剧 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/video/list?channel_id=2", more: moreList("Biên tập đề cử", "/video/list?channel_id=2") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "电视剧", action: moreList("电视剧", "/video/list?channel_id=2") },
            { name: "电影", action: moreList("电影", "/video/list?channel_id=1") },
            { name: "动漫", action: moreList("动漫", "/video/list?channel_id=4") },
            { name: "综艺", action: moreList("综艺", "/video/list?channel_id=3") }
        ] });
    sections.push({ id: "shelf0", title: "电影", subtitle: "如意视频", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/video/list?channel_id=1", more: moreList("电影", "/video/list?channel_id=1") });
    sections.push({ id: "shelf1", title: "动漫", subtitle: "如意视频", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/video/list?channel_id=4", more: moreList("动漫", "/video/list?channel_id=4") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "综艺", type: "grid", shape: "short",
        script: "search.js", input: "/video/list?channel_id=3", more: moreList("Cập nhật gần đây", "/video/list?channel_id=3") });
    return Response.success(sections);
}
