load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "动漫 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/categories/11?page={page}", more: moreList("Biên tập đề cử", "/categories/11?page={page}") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "动漫", action: moreList("动漫", "/categories/11?page={page}") },
            { name: "短剧", action: moreList("短剧", "/categories/7?page={page}") },
            { name: "电影", action: moreList("电影", "/categories/3?page={page}") },
            { name: "电视剧", action: moreList("电视剧", "/categories/1?page={page}") }
        ] });
    sections.push({ id: "shelf0", title: "短剧", subtitle: "XDM动漫", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/categories/7?page={page}", more: moreList("短剧", "/categories/7?page={page}") });
    sections.push({ id: "shelf1", title: "电影", subtitle: "XDM动漫", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/categories/3?page={page}", more: moreList("电影", "/categories/3?page={page}") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "电视剧", type: "grid", shape: "short",
        script: "search.js", input: "/categories/1?page={page}", more: moreList("Cập nhật gần đây", "/categories/1?page={page}") });
    return Response.success(sections);
}
