load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "超爽短剧 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/category/110/chaoshuangduanju/page/{page}/", more: moreList("Biên tập đề cử", "/category/110/chaoshuangduanju/page/{page}/") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "超爽短剧", action: moreList("超爽短剧", "/category/110/chaoshuangduanju/page/{page}/") },
            { name: "电影", action: moreList("电影", "/category/1/dianying/page/{page}/") },
            { name: "电视剧", action: moreList("电视剧", "/category/2/dianshiju/page/{page}/") },
            { name: "动漫", action: moreList("动漫", "/category/4/dongman/page/{page}/") }
        ] });
    sections.push({ id: "shelf0", title: "电影", subtitle: "飞兔影视", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/category/1/dianying/page/{page}/", more: moreList("电影", "/category/1/dianying/page/{page}/") });
    sections.push({ id: "shelf1", title: "电视剧", subtitle: "飞兔影视", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/category/2/dianshiju/page/{page}/", more: moreList("电视剧", "/category/2/dianshiju/page/{page}/") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "动漫", type: "grid", shape: "short",
        script: "search.js", input: "/category/4/dongman/page/{page}/", more: moreList("Cập nhật gần đây", "/category/4/dongman/page/{page}/") });
    return Response.success(sections);
}
