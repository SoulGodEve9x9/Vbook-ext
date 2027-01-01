load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "AI成人短剧 · Tuần này tinh tuyển", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/ai/ai-duanju/", more: moreList("Biên tập đề cử", "/ai/ai-duanju/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "AI成人短剧", action: moreList("AI成人短剧", "/ai/ai-duanju/") },
            { name: "AI漫剧", action: moreList("AI漫剧", "/ai/ai-manju/") },
            { name: "玩物视频", action: moreList("玩物视频", "/videos/all/") },
            { name: "国产SM", action: moreList("国产SM", "/videos/guochan-sm/") }
        ] });
    sections.push({ id: "shelf0", title: "AI漫剧", subtitle: "玩物社区", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/ai/ai-manju/", more: moreList("AI漫剧", "/ai/ai-manju/") });
    sections.push({ id: "shelf1", title: "玩物视频", subtitle: "玩物社区", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/videos/all/", more: moreList("玩物视频", "/videos/all/") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "国产SM", type: "grid", shape: "movie",
        script: "search.js", input: "/videos/guochan-sm/", more: moreList("Cập nhật gần đây", "/videos/guochan-sm/") });
    return Response.success(sections);
}
