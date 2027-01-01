load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "电影 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/dianying/?page={page}", more: moreList("Biên tập đề cử", "/dianying/?page={page}") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "电影", action: moreList("电影", "/dianying/?page={page}") },
            { name: "电视剧", action: moreList("电视剧", "/dianshiju/?page={page}") },
            { name: "动漫", action: moreList("动漫", "/dongman/?page={page}") },
            { name: "综艺", action: moreList("综艺", "/zongyi/?page={page}") }
        ] });
    sections.push({ id: "shelf0", title: "电视剧", subtitle: "蛋蛋赞影院", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/dianshiju/?page={page}", more: moreList("电视剧", "/dianshiju/?page={page}") });
    sections.push({ id: "shelf1", title: "动漫", subtitle: "蛋蛋赞影院", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/dongman/?page={page}", more: moreList("动漫", "/dongman/?page={page}") });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "综艺", type: "grid", shape: "short",
        script: "search.js", input: "/zongyi/?page={page}", more: moreList("Cập nhật gần đây", "/zongyi/?page={page}") });
    return Response.success(sections);
}
