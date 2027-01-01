load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "短剧 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/category/short", more: moreList("Biên tập đề cử", "/category/short") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "短剧", action: moreList("短剧", "/category/short") },
            { name: "电视剧", action: moreList("电视剧", "/category/tv") },
            { name: "电影", action: moreList("电影", "/category/movie") },
            { name: "动漫", action: moreList("动漫", "/category/anime") }
        ] });
    sections.push({ id: "shelf0", title: "电视剧", subtitle: "ZIP0影视", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/category/tv", more: moreList("电视剧", "/category/tv") });
    sections.push({ id: "shelf1", title: "电影", subtitle: "ZIP0影视", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/category/movie", more: moreList("电影", "/category/movie") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "动漫", type: "grid", shape: "short",
        script: "search.js", input: "/category/anime", more: moreList("Cập nhật gần đây", "/category/anime") });
    return Response.success(sections);
}
