load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Trang chủ · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/cn", more: moreList("Biên tập đề cử", "/cn") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "国产AV", action: moreList("国产AV", "/cn/category/%E5%9B%BD%E4%BA%A7AV") },
            { name: "AI短剧", action: moreList("AI短剧", "/cn/category/AI%E7%9F%AD%E5%89%A7") }
        ] });
    sections.push({ id: "shelf0", title: "国产AV", subtitle: "Taiav", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/cn/category/%E5%9B%BD%E4%BA%A7AV", more: moreList("国产AV", "/cn/category/%E5%9B%BD%E4%BA%A7AV") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "AI短剧", type: "grid", shape: "movie",
        script: "search.js", input: "/cn/category/AI%E7%9F%AD%E5%89%A7", more: moreList("Cập nhật gần đây", "/cn/category/AI%E7%9F%AD%E5%89%A7") });
    return Response.success(sections);
}
