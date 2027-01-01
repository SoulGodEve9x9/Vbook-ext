load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "Trang chủ · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/", more: moreList("Biên tập đề cử", "/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "AI短剧", action: moreList("AI短剧", "/vod/type/id/1.html") },
            { name: "成人短剧", action: moreList("成人短剧", "/vod/type/id/2.html") },
            { name: "擦边短剧", action: moreList("擦边短剧", "/vod/type/id/3.html") }
        ] });
    sections.push({ id: "shelf0", title: "AI短剧", subtitle: "51短视频", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/vod/type/id/1.html", more: moreList("AI短剧", "/vod/type/id/1.html") });
    sections.push({ id: "shelf1", title: "成人短剧", subtitle: "51短视频", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/vod/type/id/2.html", more: moreList("成人短剧", "/vod/type/id/2.html") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "擦边短剧", type: "grid", shape: "short",
        script: "search.js", input: "/vod/type/id/3.html", more: moreList("Cập nhật gần đây", "/vod/type/id/3.html") });
    return Response.success(sections);
}
