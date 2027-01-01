load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "首页 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/", more: moreList("Biên tập đề cử", "/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "日本动漫", action: moreList("日本动漫", "/bgmshow/20-----------.html") },
            { name: "国产动漫", action: moreList("国产动漫", "/bgmshow/21-----------.html") }
        ] });
    sections.push({ id: "shelf0", title: "日本动漫", subtitle: "AkiAnime", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/bgmshow/20-----------.html", more: moreList("日本动漫", "/bgmshow/20-----------.html") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "国产动漫", type: "grid", shape: "short",
        script: "search.js", input: "/bgmshow/21-----------.html", more: moreList("Cập nhật gần đây", "/bgmshow/21-----------.html") });
    return Response.success(sections);
}
