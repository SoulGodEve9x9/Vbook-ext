load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "精选 · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/", more: moreList("Biên tập đề cử", "/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "精选", action: moreList("精选", "/") },
            { name: "华语AV", action: moreList("华语AV", "/categories/cnav/") },
            { name: "中文字幕", action: moreList("中文字幕", "/categories/zm/") },
            { name: "91视频", action: moreList("91视频", "/categories/91porn/") }
        ] });
    sections.push({ id: "shelf0", title: "华语AV", subtitle: "91热爆", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/categories/cnav/", more: moreList("华语AV", "/categories/cnav/") });
    sections.push({ id: "shelf1", title: "中文字幕", subtitle: "91热爆", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/categories/zm/", more: moreList("中文字幕", "/categories/zm/") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "91视频", type: "grid", shape: "movie",
        script: "search.js", input: "/categories/91porn/", more: moreList("Cập nhật gần đây", "/categories/91porn/") });
    return Response.success(sections);
}
