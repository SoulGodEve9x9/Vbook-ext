load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "中文字幕 · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/zh/chinese_list/all/1.html", more: moreList("Biên tập đề cử", "/zh/chinese_list/all/1.html") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "中文字幕", action: moreList("中文字幕", "/zh/chinese_list/all/1.html") },
            { name: "有码", action: moreList("有码", "/zh/censored_list/all/1.html") },
            { name: "无码", action: moreList("无码", "/zh/uncensored_list/all/1.html") }
        ] });
    sections.push({ id: "shelf0", title: "有码", subtitle: "7mmtv", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/zh/censored_list/all/1.html", more: moreList("有码", "/zh/censored_list/all/1.html") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "无码", type: "grid", shape: "movie",
        script: "search.js", input: "/zh/uncensored_list/all/1.html", more: moreList("Cập nhật gần đây", "/zh/uncensored_list/all/1.html") });
    return Response.success(sections);
}
