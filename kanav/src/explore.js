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
        script: "search.js", input: "/index.php/vod/type/id/1.html", more: moreList("Biên tập đề cử", "/index.php/vod/type/id/1.html") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "中文字幕", action: moreList("中文字幕", "/index.php/vod/type/id/1.html") },
            { name: "国产AV", action: moreList("国产AV", "/index.php/vod/type/id/4.html") },
            { name: "日韩有码", action: moreList("日韩有码", "/index.php/vod/type/id/2.html") },
            { name: "日韩无码", action: moreList("日韩无码", "/index.php/vod/type/id/3.html") }
        ] });
    sections.push({ id: "shelf0", title: "国产AV", subtitle: "KanAV", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/index.php/vod/type/id/4.html", more: moreList("国产AV", "/index.php/vod/type/id/4.html") });
    sections.push({ id: "shelf1", title: "日韩有码", subtitle: "KanAV", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/index.php/vod/type/id/2.html", more: moreList("日韩有码", "/index.php/vod/type/id/2.html") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "日韩无码", type: "grid", shape: "movie",
        script: "search.js", input: "/index.php/vod/type/id/3.html", more: moreList("Cập nhật gần đây", "/index.php/vod/type/id/3.html") });
    return Response.success(sections);
}
