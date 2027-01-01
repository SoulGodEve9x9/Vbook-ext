load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "连续剧 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/dsapi/2", more: moreList("Biên tập đề cử", "/dsapi/2") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "连续剧", action: moreList("连续剧", "/dsapi/2") },
            { name: "电影", action: moreList("电影", "/dsapi/1") },
            { name: "漫剧", action: moreList("漫剧", "/dsapi/3") },
            { name: "综艺", action: moreList("综艺", "/dsapi/23") },
            { name: "纪录片", action: moreList("纪录片", "/dsapi/24") }
        ] });
    sections.push({ id: "shelf0", title: "电影", subtitle: "奈飞工厂", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/dsapi/1", more: moreList("电影", "/dsapi/1") });
    sections.push({ id: "shelf1", title: "漫剧", subtitle: "奈飞工厂", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/dsapi/3", more: moreList("漫剧", "/dsapi/3") });
    sections.push({ id: "shelf2", title: "综艺", subtitle: "奈飞工厂", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/dsapi/23", more: moreList("综艺", "/dsapi/23") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "纪录片", type: "grid", shape: "short",
        script: "search.js", input: "/dsapi/24", more: moreList("Cập nhật gần đây", "/dsapi/24") });
    return Response.success(sections);
}
