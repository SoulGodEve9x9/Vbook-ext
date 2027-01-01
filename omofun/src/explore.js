load('config.js');
// Fanqie-style discover page: editor shelf, ranking, genre chips,
// category shelves and a latest grid, all from this site's real
// home/genre inputs (search.js listing, enriched card metadata).
function moreList(name, input) {
    return { type: "list", name: name, script: "search.js", input: input };
}
function execute() {
    let sections = [];
    sections.push({ id: "editor", title: "Biên tập đề cử", subtitle: "动漫 · Tuần này tinh tuyển", type: "horizontal_list", shape: "short",
        script: "search.js", input: "/vod/type/anime.html", more: moreList("Biên tập đề cử", "/vod/type/anime.html") });
    sections.push({ id: "genres", title: "Thể loại", subtitle: "Chọn theo gu của bạn",
        type: "chip", items: [
            { name: "动漫", action: moreList("动漫", "/vod/type/anime.html") },
            { name: "剧场版", action: moreList("剧场版", "/vod/type/movie.html") }
        ] });
    sections.push({ id: "latest", title: "Cập nhật gần đây", subtitle: "剧场版", type: "grid", shape: "short",
        script: "search.js", input: "/vod/type/movie.html", more: moreList("Cập nhật gần đây", "/vod/type/movie.html") });
    return Response.success(sections);
}
