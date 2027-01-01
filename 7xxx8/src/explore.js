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
        script: "search.js", input: "/category/ai-duanju", more: moreList("Biên tập đề cử", "/category/ai-duanju") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "AI成人短剧", action: moreList("AI成人短剧", "/category/ai-duanju") },
            { name: "国产系列", action: moreList("国产系列", "/category/guochan") },
            { name: "日韩高清", action: moreList("日韩高清", "/category/rihan") },
            { name: "无码专区", action: moreList("无码专区", "/category/wuma") }
        ] });
    sections.push({ id: "shelf0", title: "国产系列", subtitle: "78午夜小电影", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/category/guochan", more: moreList("国产系列", "/category/guochan") });
    sections.push({ id: "shelf1", title: "日韩高清", subtitle: "78午夜小电影", type: "horizontal_list", shape: "movie",
        script: "search.js", input: "/category/rihan", more: moreList("日韩高清", "/category/rihan") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "无码专区", type: "grid", shape: "movie",
        script: "search.js", input: "/category/wuma", more: moreList("Cập nhật gần đây", "/category/wuma") });
    return Response.success(sections);
}
